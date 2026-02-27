
const { config_jwt } = require("../../../config/config");
const jwt = require("jsonwebtoken");

const exportData = {};
exportData.userGet = (req, res) => {
    try {
        const headers = req.headers;
        if (!headers.token) {
            res.status(400).json({
                success: false,
                message: "Token not found !",
                res: ''
            });
        }
        const user = jwt.verify(headers.token, config_jwt.secret);
        let response = {
            status: 200,
            msg: 'get user data',
            res: user
        }
        res.status(200).json(response);
    } catch (error) {
        console.error(error);
        res.status(500).json(error);
    }

}

module.exports = exportData;