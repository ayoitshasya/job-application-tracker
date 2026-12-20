const express = require('express');
const controller = require('../controllers/applicationController');
const { validateList, validateId, validateCreate, validateUpdate } = require('../middleware/validate');

const router = express.Router();

// Each route runs its validation first, then the controller.
router.get('/', validateList, controller.list);
router.get('/:id', validateId, controller.getOne);
router.post('/', validateCreate, controller.create);
router.put('/:id', validateUpdate, controller.update);
router.delete('/:id', validateId, controller.remove);

module.exports = router;
