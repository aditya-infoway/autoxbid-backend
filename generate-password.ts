import bcrypt from "bcrypt";

const generateHash = async () => {
    const password = "Admin@123";

    const hashedPassword = await bcrypt.hash(password, 12);

    console.log("Original Password:", password);
    console.log("Bcrypt Password:", hashedPassword);
};

generateHash();