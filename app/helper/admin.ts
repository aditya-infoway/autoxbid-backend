import db from "../models";

const checktoken = async (token: string) => {
    const admin = await db.admin.findOne({
        where: {
            token,
            delete: 0,
        },
        attributes: ["adminId"],
        raw: true,
    });

    return admin;
};

export default { checktoken };