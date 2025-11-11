class AdminManager {
    constructor(fsManager) {
        this.fsManager = fsManager;
    }

    /**
     * TODO : Réinitialiser toutes les images : rendre publiques, réinitialiser le nombre de vues, désactiver la suppression immédiate
     */
    async resetImages() {
       const images = await this.fsManager.readDB();
       images.forEach(img =>{
        img.status ='public';
        img.views = 0;
        img.immediateDelete = false;
       });
       await this.fsManager.writeDB(images);
    }
}

module.exports = AdminManager;
