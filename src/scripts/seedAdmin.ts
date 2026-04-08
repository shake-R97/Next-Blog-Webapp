import { prisma } from "../lib/prisma"
import { UserRole } from "../middlewares/auth"

async function seedAdmin() {

    try {

        const adminData = {
            name: "Yousuf Shake",
            email: "yousuf@gmail.com",
            role: UserRole.ADMIN,
            password: "admin1234"
        }

        // check user exist on db or not
        const existingUser = await prisma.user.findUnique({
            where: {
                email: adminData.email
            }
        });

        if (existingUser) {
            throw new Error("User already in the DB")
        }

        const signUpAdmin = await fetch("http://localhost:5000/api/auth/sign-up/email", {

            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Origin": "http://localhost:4000",  
                // "Accept": "application/json"
            },
            // credentials: "include",
            body: JSON.stringify(adminData)
        })

        if(signUpAdmin.ok){
            await prisma.user.update({
                where:{
                    email: adminData.email
                },
                data: {
                    emailVerified: true
                }
            })
        }

        
        console.log(signUpAdmin);

    } catch (err) {
        console.error(err)
    }
}

seedAdmin()