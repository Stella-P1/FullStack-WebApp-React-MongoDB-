const { randomUUID } = require('node:crypto');
const HTTP_STATUS = require('../consts');
const Path = require('path');

class ImagesManager {
    constructor(fsManager) {
        this.fsManager = fsManager;
    }

    /**
     * Récupèrer les métadonnées de toutes les images sans leurs codes secrets
     * @returns {Object[]} - Métadonnées des images
     */
    async getAllImages() {
        return (await this.fsManager.readDB()).map(img => {
            const { secretCode, ...publicData } = img;
            return publicData;
        });
    }


    async getImageById(id, code = null) {
        const images = await this.fsManager.readDB();
        const img = images.find(i => i.id === id);
        if (!img) {
            return { error: HTTP_STATUS.NOT_FOUND };
        }
        if (img.status === 'private' && img.secretCode !== code) {
            return { error: HTTP_STATUS.FORBIDDEN };
        }
        img.views += 1;
        await this.fsManager.writeDB(images);
        const { secretCode, ...publicData } = img;
        return publicData;
    }

    async getImageFileById(id, code = null) {
        const images = await this.fsManager.readDB();
        const img = images.find(i => i.id === id);
        if (!img) return { error: HTTP_STATUS.NOT_FOUND };
        if (img.status === 'private' && img.secretCode !== code){
            return { error: HTTP_STATUS.FORBIDDEN};
        }
        const filePath = Path.join(this.fsManager.imagesDir, img.filename);
        if (img.maxViews !== null && img.views >= img.maxViews){
            if (img.immediateDelete){
                return {filePath, deleteAfterSend:true,deletionCode:img.secretCode};
            } else {
                img.status = 'private';
                img.maxViews = null;
                await this.fsManager.writeDB(images);
            }
        }
        return { filePath, deleteAfterSend: false, deletionCode: null };
    }


    async createImage({ title, image, status, maxViews, immediateDelete }) {
        // ------- SOLUTION -------
        const id = randomUUID();
        const filename = `${id}_${image.name}`;
        /* eslint-disable-next-line no-magic-numbers */
        const secretCode = Array.from({ length: 6 }, () => Math.random().toString(36)[2]).join('').toUpperCase();
        await this.fsManager.saveImageFile(image, filename);
        const newImage = {id, title, filename, secretCode, status, createdAt: new Date().toISOString(), views:0,
             maxViews:maxViews||null, immediateDelete:immediateDelete===true||immediateDelete==='true'};
        const images = await this.fsManager.readDB();
        images.push(newImage);
        await this.fsManager.writeDB(images);
        return newImage;
    }

    async updateImage(id, code, { title, status, maxViews, immediateDelete }) {
        const images = await this.fsManager.readDB();
        const img = images.find(i=>i.id===id);
        if (!img){
            return {error:HTTP_STATUS.NOT_FOUND};
        }
        if (img.secretCode !== code){
            return {error:HTTP_STATUS.FORBIDDEN};
        }
        if (title !== undefined){
             img.title = title;}
        if (status !== undefined){
            img.status = status;
        }
        if (maxViews !== undefined){
            img.maxViews = maxViews;
        }
        if (immediateDelete !== undefined){
            img.immediateDelete = immediateDelete;
        }
        if (img.maxViews !== null && img.views >= img.maxViews){
            if (img.immediateDelete){
                await this.deleteImage(id, code);
                return {error:HTTP_STATUS.NOT_FOUND};
            }
            else {
                img.status = 'private';
                img.maxViews = null;
            }
        }
        await this.fsManager.writeDB(images);
        const {secretCode, ...publicData} = img;
        return publicData;
    }


    async deleteImage(id, code) {
        const images = await this.fsManager.readDB();
        const img = images.find(i=>i.id===id);
        if (!img){
            return {error:HTTP_STATUS.NOT_FOUND};
        }
        if (img.secretCode !== code){
            return {error:HTTP_STATUS.FORBIDDEN};
        }
        await this.fsManager.deleteImageFile(img.filename);
        images.splice(images.findIndex(i=>i.id === id), 1);
        await this.fsManager.writeDB(images);
        return {success : true};
    }
}

module.exports = ImagesManager;
