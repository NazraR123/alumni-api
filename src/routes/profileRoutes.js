const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const profileController = require('../controllers/profileController');

/**
 * @swagger
 * tags:
 *   name: Profile
 *   description: Alumni profile management
 */

/**
 * @swagger
 * /api/profile:
 *   get:
 *     summary: Get my profile
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile data returned
 *       401:
 *         description: Unauthorized
 */
router.get('/', protect, profileController.getProfile);

/**
 * @swagger
 * /api/profile/basic:
 *   put:
 *     summary: Update basic profile info
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: John Smith
 *               bio:
 *                 type: string
 *                 example: Software engineer graduated from IIT
 *               linkedinUrl:
 *                 type: string
 *                 example: https://linkedin.com/in/johnsmith
 *     responses:
 *       200:
 *         description: Profile updated successfully
 */
router.put('/basic', protect, profileController.updateBasicInfo);

/**
 * @swagger
 * /api/profile/image:
 *   post:
 *     summary: Upload profile image
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Image uploaded successfully
 */
router.post('/image', protect, upload.single('image'), profileController.uploadImage);

/**
 * @swagger
 * /api/profile/completion:
 *   get:
 *     summary: Get profile completion percentage
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Returns completion percentage and status
 */
router.get('/completion', protect, profileController.getCompletionStatus);

/**
 * @swagger
 * /api/profile/degree:
 *   post:
 *     summary: Add a degree
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: BSc Computer Science
 *               institution:
 *                 type: string
 *                 example: IIT
 *               url:
 *                 type: string
 *                 example: https://iit.ac.lk
 *               completionDate:
 *                 type: string
 *                 example: 2023-06-01
 *     responses:
 *       201:
 *         description: Degree added successfully
 */
router.post('/degree', protect, profileController.addDegree);

/**
 * @swagger
 * /api/profile/degree/{degreeId}:
 *   put:
 *     summary: Edit a degree
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: degreeId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               institution:
 *                 type: string
 *               url:
 *                 type: string
 *               completionDate:
 *                 type: string
 *     responses:
 *       200:
 *         description: Degree updated successfully
 *   delete:
 *     summary: Delete a degree
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: degreeId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Degree deleted successfully
 */
router.put('/degree/:degreeId', protect, profileController.editDegree);
router.delete('/degree/:degreeId', protect, profileController.deleteDegree);

/**
 * @swagger
 * /api/profile/certification:
 *   post:
 *     summary: Add a certification
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: AWS Certified Developer
 *               institution:
 *                 type: string
 *                 example: Amazon
 *               url:
 *                 type: string
 *                 example: https://aws.amazon.com
 *               completionDate:
 *                 type: string
 *                 example: 2023-01-15
 *     responses:
 *       201:
 *         description: Certification added successfully
 */
router.post('/certification', protect, profileController.addCertification);

/**
 * @swagger
 * /api/profile/certification/{certId}:
 *   put:
 *     summary: Edit a certification
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: certId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               institution:
 *                 type: string
 *               url:
 *                 type: string
 *               completionDate:
 *                 type: string
 *     responses:
 *       200:
 *         description: Certification updated successfully
 *   delete:
 *     summary: Delete a certification
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: certId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Certification deleted successfully
 */
router.put('/certification/:certId', protect, profileController.editCertification);
router.delete('/certification/:certId', protect, profileController.deleteCertification);

/**
 * @swagger
 * /api/profile/licence:
 *   post:
 *     summary: Add a licence
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: AWS Solutions Architect
 *               institution:
 *                 type: string
 *                 example: Amazon
 *               url:
 *                 type: string
 *                 example: https://aws.amazon.com
 *               completionDate:
 *                 type: string
 *                 example: 2023-01-15
 *     responses:
 *       201:
 *         description: Licence added successfully
 */
router.post('/licence', protect, profileController.addLicence);

/**
 * @swagger
 * /api/profile/licence/{licenceId}:
 *   put:
 *     summary: Edit a licence
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: licenceId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               institution:
 *                 type: string
 *               url:
 *                 type: string
 *               completionDate:
 *                 type: string
 *     responses:
 *       200:
 *         description: Licence updated successfully
 *   delete:
 *     summary: Delete a licence
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: licenceId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Licence deleted successfully
 */
router.put('/licence/:licenceId', protect, profileController.editLicence);
router.delete('/licence/:licenceId', protect, profileController.deleteLicence);

/**
 * @swagger
 * /api/profile/course:
 *   post:
 *     summary: Add a professional course
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: Node.js Masterclass
 *               institution:
 *                 type: string
 *                 example: Udemy
 *               url:
 *                 type: string
 *                 example: https://udemy.com
 *               completionDate:
 *                 type: string
 *                 example: 2023-03-01
 *     responses:
 *       201:
 *         description: Course added successfully
 */
router.post('/course', protect, profileController.addCourse);

/**
 * @swagger
 * /api/profile/course/{courseId}:
 *   put:
 *     summary: Edit a course
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               institution:
 *                 type: string
 *               url:
 *                 type: string
 *               completionDate:
 *                 type: string
 *     responses:
 *       200:
 *         description: Course updated successfully
 *   delete:
 *     summary: Delete a course
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: courseId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Course deleted successfully
 */
router.put('/course/:courseId', protect, profileController.editCourse);
router.delete('/course/:courseId', protect, profileController.deleteCourse);

/**
 * @swagger
 * /api/profile/employment:
 *   post:
 *     summary: Add employment history
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               company:
 *                 type: string
 *                 example: Google
 *               role:
 *                 type: string
 *                 example: Software Engineer
 *               startDate:
 *                 type: string
 *                 example: 2023-07-01
 *               endDate:
 *                 type: string
 *                 example: null
 *               description:
 *                 type: string
 *                 example: Working on search algorithms
 *     responses:
 *       201:
 *         description: Employment added successfully
 */
router.post('/employment', protect, profileController.addEmployment);

/**
 * @swagger
 * /api/profile/employment/{employmentId}:
 *   put:
 *     summary: Edit employment history
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: employmentId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               company:
 *                 type: string
 *               role:
 *                 type: string
 *               startDate:
 *                 type: string
 *               endDate:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Employment updated successfully
 *   delete:
 *     summary: Delete employment history
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: employmentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Employment deleted successfully
 */
router.put('/employment/:employmentId', protect, profileController.editEmployment);
router.delete('/employment/:employmentId', protect, profileController.deleteEmployment);

module.exports = router;
