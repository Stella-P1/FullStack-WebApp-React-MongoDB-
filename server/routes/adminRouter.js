const express = require('express');
const HTTP_STATUS = require('../consts');

class AdminRouter {
    constructor(adminManager) {
        this.router = express.Router();
        this.adminManager = adminManager;
        this.configureRoutes();
    }

    configureRoutes() {
        // TODO : Définir une route pour réinitialiser les images utilisant this.adminManager.resetImages

        /**
         * @swagger
         * /admin/reset:
         *   delete:
         *     tags:
         *       - Admin
         *     summary: Reinitialise toutes les images a l'état public
         *     description: Met a jour toutes les images avec un statut public, 0 vues, supprime les limites de vues et désactive l'option de suppression immediate.
         *     responses:
         *       204:
         *          description : Les images ont été reset sans problèmes
         *       500:
         *         description: Erreur interne du serveur
         */
        this.router.delete('/reset', async (req, res) => {
            try {
                await this.adminManager.resetImages();
                res.status(HTTP_STATUS.NO_CONTENT).send();
            } catch (e) {
                res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({error : e.message});
            }
        });
    }
}

module.exports = AdminRouter;
