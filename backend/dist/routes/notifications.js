"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const router = (0, express_1.Router)();
router.get('/', (req, res) => {
    res.json([
        { id: 'notif1', type: 'reply', message: 'Someone replied to your thread', read: false }
    ]);
});
exports.default = router;
