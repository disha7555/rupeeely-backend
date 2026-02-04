const express = require('express');
const router = express.Router();
const {create,read,readOne,update,deleteOne}=require('../controllers/budget.controller')
const {requireAuth}= require("../middleware/requireAuth");
const { monthlySummary } = require('../controllers/budget.controller');
router.post('/',requireAuth,create);
router.get('/',requireAuth,read);
router.get('/summary',requireAuth,monthlySummary);
router.get('/:id',requireAuth,readOne);
router.put('/:id',requireAuth,update);
router.delete('/:id',requireAuth,deleteOne);

module.exports = router;