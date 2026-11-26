import express from 'express';
import {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
} from '../controllers/employeeController.js';
import {
  employeeValidationRules,
  idParamValidation,
  handleValidationErrors,
} from '../middleware/validate.js';

const router = express.Router();

router
  .route('/')
  .post(employeeValidationRules, handleValidationErrors, createEmployee)
  .get(getEmployees);

router
  .route('/:id')
  .get(idParamValidation, handleValidationErrors, getEmployeeById)
  .put(idParamValidation, employeeValidationRules, handleValidationErrors, updateEmployee)
  .delete(idParamValidation, handleValidationErrors, deleteEmployee);

export default router;
