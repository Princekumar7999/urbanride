
const axios = require('axios');

const testUser = {
    name: "Test User",
    email: "test" + Date.now() + "@example.com",
    phone: "1234567890",
    password: "password123"
};

console.log("Attempting to register:", testUser);

axios.post('http://localhost:5001/api/auth/register', testUser)
    .then(res => {
        console.log("✅ Registration Successful!");
        console.log("Status:", res.status);
        console.log("Data:", res.data);
    })
    .catch(err => {
        console.error("❌ Registration Failed!");
        if (err.response) {
            console.error("Status:", err.response.status);
            console.error("Data:", err.response.data);
        } else {
            console.error("Error:", err.message);
        }
    });
