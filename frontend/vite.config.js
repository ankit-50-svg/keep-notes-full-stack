const { defineConfig } = require("vite");
const path = require("node:path");

module.exports = defineConfig({
    root: __dirname,
    build: {
        rollupOptions: {
            input: {
                home: path.resolve(__dirname, "index.html"),
                register: path.resolve(__dirname, "register.html"),
                login: path.resolve(__dirname, "login.html"),
                logout: path.resolve(__dirname, "logout.html")
            }
        }
    },
    server: {
        proxy: {
            "/api": "http://localhost:5000",
            "/admin": "http://localhost:5000"
        }
    }
});