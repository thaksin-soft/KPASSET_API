const request = require("express/lib/request");
const { connected, secretKey } = require('../../../setting/connect');
const queries = require('../../queries/function/login_query');
const { response } = require("express");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');


const login = async (request, respond) => { // ເພີ່ມ async ເພື່ອໃຊ້ await ກັບ bcrypt
    const { username, password } = request.body;

    console.log("--- Check Connection ---");
    console.log("ຂໍ້ມູນທີ່ Require ມາໄດ້:", connected);
    console.log("Database Pool:", connected ? "Ready" : "Null");
  

    try {
        // 1. ຄົ້ນຫາ User ໂດຍໃຊ້ແຕ່ username ($1) ຢ່າງດຽວ
        // SQL ຄວນເປັນ: SELECT * FROM users WHERE username = $1
        connected.query(queries.login_user, [username], async (error, results) => {
            if (error) {
                console.error(error);
                return respond.status(500).json({ message: "Internal Server Error" });
            }
     
            // 2. ກວດສອບຜົນຮັບໃນ .rows.length (PostgreSQL Style)
            if (results.rows.length > 0) {
                const user = results.rows[0];

                // 3. ໃຊ້ bcrypt ທຽບລະຫັດ (ເພາະໃນ DB ມັນເຂົ້າລະຫັດໄວ້)
                const isMatch = await bcrypt.compare(password, user.passwords);
                console.log(isMatch);

                if (isMatch) {
                    // 4. ສ້າງ Token ຖ້າລະຫັດຖືກ
                    const accessToken = jwt.sign(
                        { id: user.full_name, depart_id: user.depart_id }, 
                        secretKey, 
                        { expiresIn: '24h' }
                    );

                    respond.json({
                        'resultCode': 'OK',
                        'depart_id': user.depart_id,
                        'full_name': user.full_name,
                        'role_id': user.roles,
                        'accessToken': accessToken
                    });
                } else {
                    // ລະຫັດຜິດ
                    respond.status(401).json({ "message": "ຊື່ຜູ້ໃຊ້ຫຼືລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ" });
                }
            } else {
                // ບໍ່ພົບຊື່ຜູ້ໃຊ້
                respond.status(401).json({ "message": "ຊື່ຜູ້ໃຊ້ຫຼືລະຫັດຜ່ານບໍ່ຖືກຕ້ອງ" });
            }
        });
    } catch (err) {
        respond.status(500).send("Error: " + err.message);
    }
};

module.exports = {
  login,
};