const express = require('express');
const router = express.Router();
const {create,read,readOne,update,deleteOne,readList}=require('../controllers/category.controller')
const {requireAuth}= require("../middleware/requireAuth");
router.post('/',requireAuth,create);
router.get('/',requireAuth,read);
router.get('/list',requireAuth,readList)
router.get('/:id',requireAuth,readOne);
router.put('/:id',requireAuth,update);
router.delete('/:id',requireAuth,deleteOne);

module.exports = router;