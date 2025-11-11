const express = require('express');
const HTTP_STATUS = require('../consts');

class ImagesRouter {
    constructor(imagesManager) {
        this.router = express.Router();
        this.imagesManager = imagesManager;
        this.configureRoutes();
    }

    configureRoutes() {
        /**
         * @swagger
         * /images:
         *   get:
         *     tags:
         *       - Images
         *     summary: Récupère toutes les images
         *     description: Retourne la liste des images publiques et privées en excluant leur code secret
         *     responses:
         *       200:
         *         description: Liste des images récupérée avec succès
         *       500:
         *         description: Erreur interne du serveur
         */
        this.router.get('/', async (req, res) => {
            try {
                const images = await this.imagesManager.getAllImages();
                res.json(images);
            } catch (e) {
                res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ error: e.message });
            }
        });

        /**
         * @swagger
         * /images/static/{id}:
         *   get:
         *     tags:
         *       - Images
         *     summary: Récupère le fichier image
         *     description: Retourne le fichier image par son ID. Si l'image est privée, le code secret est requis.
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         description: ID unique de l'image
         *         schema:
         *           type: string
         *       - in: query
         *         name: code
         *         description: Code secret pour accéder à une image privée
         *         schema:
         *           type: string
         *     responses:
         *       200:
         *         description: Fichier image
         *         content:
         *           image/*:
         *             schema:
         *               type: string
         *               format: binary
         *       403:
         *         description: Code secret invalide ou manquant pour une image privée
         *       404:
         *         description: Image non trouvée
         */
        this.router.get('/static/:id', async (req, res) => {
            const { id } = req.params;
            const { code } = req.query;

            const result = await this.imagesManager.getImageFileById(id, code);
            if (this.handleErrorResponse(result, res)) return;

            res.sendFile(result.filePath, {}, async (err) => {
                if (err) {
                    console.error('Error sending file:', err);
                }
                if (result.deleteAfterSend) {
                    await this.imagesManager.deleteImage(id, result.deletionCode);
                }
            });
        });


        /**
         * @swagger
         * /images/{id}:
         *  get:
         *      tags:
         *          - Images
         *      summary : Récupère les métadonnées d'une image
         *      description : Retourne les métadonnées d'une image par son ID. Si l'image est privée, on requiert le code secret.
         *      parameters:
         *          - in: path
         *            name: id
         *            required : true
         *            description : ID unique de l'image
         *            schema:
         *              type: string
         *          - in: query
         *            name : code
         *            description: Code secret
         *            schema:
         *            type : string
         *      responses:
         *          200:
         *              description: Métadonnées de l'image
         *          403:
         *              description: Code secret invalide ou manquant pour une image privée
         *          404:
         *              description: Image non trouvée
         *          500:
         *              description: Erreur interne du serveur 
         */
        this.router.get('/:id', async (req, res) => {
            try {
                const { id } = req.params;
                const { code } = req.query;
                const result = await this.imagesManager.getImageById(id, code);
                if (this.handleErrorResponse(result, res)){return;}
                res.json(result);
            } catch (e) {
                res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ error: e.message });
            }
        });


        /**
         * @swagger
         * /images:
         *  post:
         *      tags:
         *          - Images
         *      summary: Publie une nouvelle image
         *      description: Crée une nouvelle image avec les métadonnées fournies
         *      requestBody:
         *          required: true
         *          content:
         *              multipart/form-data:
         *                  schema:
         *              type: object
         *              required:
         *                  - title
         *                  - image
         *                  - status
         *              properties:
         *                  title:
         *                      type: string
         *                      description: Titre de l'image
         *                  image:
         *                      type: string
         *                      format: binary
         *                      description: Fichier image
         *                  status:
         *                      type: string
         *                      enum: [public, private]
         *                      description: Statut de visibilité de l'image
         *                  maxViews:
         *                      type: integer
         *                      description: Nombre maximum de vues (si la valeur est null, il n'y a pas de maximum)
         *                  immediateDelete:
         *                      type: string
         *                      enum: ['true','false']
         *                      description: Supression immédiate si max de vues atteint
         *      responses:
         *          201:
         *              description: Image créée avec succès
         *          400:
         *              description: Fichier image manquant ou données invalides
         *          500:
         *              description: Erreur interne du serveur
         */
        this.router.post('/', async (req, res) => {
            try {
                    if (!req.files || !req.files.image) {
                        return res.status(HTTP_STATUS.BAD_REQUEST).json({ error: 'Image file required' });
                    }
            
            const {title, status, maxViews, immediateDelete} = req.body;
            const image = req.files.image;
            const result = await this.imagesManager.createImage({
                title, image, status,
                 maxViews: maxViews ? parseInt(maxViews): null,
                 immediateDelete
            });
            res.status(HTTP_STATUS.CREATED).json(result );}
            catch (e) {
                res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({error: e.message});
            }

        });


        /**
         * @swagger
         * /images/{id}:
         *   patch:
         *     tags:
         *       - Images
         *     summary: Modifie une image existante
         *     description: Met à jour les métadonnées d'une image. Le code secret est toujours requis.
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         description: ID unique de l'image
         *         schema:
         *           type: string
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             type: object
         *             required:
         *               - code
         *             properties:
         *               code:
         *                 type: string
         *                 description: Code secret pour modifier l'image
         *               title:
         *                 type: string
         *                 description: Nouveau titre (optionnel)
         *               status:
         *                 type: string
         *                 enum: [public, private]
         *                 description: Nouveau statut (optionnel)
         *               maxViews:
         *                 type: integer
         *                 description: Nouveau nombre maximum de vues (optionnel)
         *               immediateDelete:
         *                 type: boolean
         *                 description: Nouvelle option de suppression immédiate (optionnel)
         *     responses:
         *       200:
         *         description: Image modifiée avec succès
         *       403:
         *         description: Code secret invalide
         *       404:
         *         description: Image non trouvée ou supprimée suite à la modification
         *       500:
         *         description: Erreur interne du serveur                        
         */
        this.router.patch('/:id', async (req, res) => {
            try{
            const { id } = req.params;
            const { code, title, status, maxViews, immediateDelete } = req.body;
            if (!code){
                return res.status(HTTP_STATUS.BAD_REQUEST).json({error:'Secret code required'});
            }
            const result = await this.imagesManager.updateImage(id, code, {title, status, maxViews, immediateDelete});
            if (this.handleErrorResponse(result, res)) {return;}
            res.json(result);
        }catch (e){
            res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({error: e.message});
        }
        });

        // TODO : Définir une route pour supprimer une image utilisant this.imagesManager.deleteImage

        /**
         * @swagger
         * /images/{id}:
         *   delete:
         *     tags:
         *       - Images
         *     summary: Supprime une image
         *     description: Supprime définitivement une image et son fichier. Le code secret est toujours requis.
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         description: ID unique de l'image
         *         schema:
         *           type: string
         *       - in: query
         *         name: code
         *         required: true
         *         description: Code secret pour supprimer l'image
         *         schema:
         *           type: string
         *     responses:
         *       204:
         *         description: Image supprimée avec succès
         *       400:
         *         description: Code secret manquant
         *       403:
         *         description: Code secret invalide
         *       404:
         *         description: Image non trouvée
         *       500:
         *         description: Erreur interne du serveur
         */
        this.router.delete('/:id', async (req, res) => {
            try {
                const { id } = req.params;
                const { code } = req.query;
                if (!code){
                    return res.status(HTTP_STATUS.BAD_REQUEST).json({error: 'Secret code required'});
                }
                const result = await this.imagesManager.deleteImage(id, code);
                if (this.handleErrorResponse(result,res)){return};
                res.status(HTTP_STATUS.NO_CONTENT).send();

            } catch(e){ 
                res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({error:e.message});
            }
        });
    }

    /**
     * Gère la réponse en cas d'erreur
     * @param {{error?: number}} result - Résultat de l'opération
     * @param {Response} res - Réponse de la requête HTTP
     * @returns {boolean} - True si la réponse est 404 ou 403
     */
    handleErrorResponse(result, res) {
        if (result && result.error === HTTP_STATUS.NOT_FOUND) {
            res.status(HTTP_STATUS.NOT_FOUND).json({ error: 'Not found' });
            return true;
        }
        if (result && result.error === HTTP_STATUS.FORBIDDEN) {
            res.status(HTTP_STATUS.FORBIDDEN).json({ error: 'Forbidden' });
            return true;
        }
        return false;
    }
}

module.exports = ImagesRouter;
