import { Router } from "express";

import { login } from "../../controllers/superadmin/controller/admin";

import { login as loginValidator } from "../../controllers/superadmin/validator/admin";

import adminToken from "../../middleware/adminToken";

const routes = Router();

// Validation
const validate = (schema: any) => (req: any, res: any, next: any) => {

    const { error } = schema.validate(req.body);

    if (error) {
        const message = error.details
            .map((item: any) => item.message)
            .join(",");

        return res.status(400).json({
            success: false,
            message,
        });
    }

    next();
};

// ======================================
// ADMIN LOGIN
// ======================================

routes.post(
    "/login",
    validate(loginValidator),
    login
);
// ======================================
// TOKEN AUTHENTICATION
// ======================================

routes.use(adminToken);

// ======================================
// ADMIN PROFILE
// ======================================

routes.get("/profile", (req, res) => {

    const adminData = res.locals.admin;

    return res.status(200).json({
        success: true,
        message: "Admin profile fetched successfully",
        data: {
            adminId: adminData.adminId,
            name: adminData.name,
            email: adminData.email,
        },
    });

});

export default routes;