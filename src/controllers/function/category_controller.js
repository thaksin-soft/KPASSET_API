// ລຶບ require("express/lib/request") ອອກ
const { request } = require('express');
const { connected,  secretKey} = require('../../../setting/connect');
const queries = require('../../queries/function/category_query');
const jwt = require('jsonwebtoken');


const addcategory = (req, res) => { // ໃຊ້ req, res ຈະເບິ່ງງ່າຍກວ່າ
 
    const { categoryname } = req.body;

    console.log("--- DEBUG START ---");
    console.log("Token ທີ່ຮັບມາ:", req.token); 
    console.log("SecretKey ທີ່ໃຊ້ Verify:", secretKey);
    console.log("--- DEBUG END ---");

    // ກວດເບິ່ງວ່າ token ຖືກສົ່ງມາຈາກ middleware ແທ້ຫຼືບໍ່
    if (!req.token) {
        return res.status(403).json({ message: "ບໍ່ມີ Token ສົ່ງມາ" });
    }

    console.log("DEBUG TOKEN:", req.token);



    jwt.verify(req.token, secretKey, (err, rtoken) => {
        if (err) {
            console.error("JWT Error:", err.message);
            // ຖ້າໝົດອາຍຸໃຫ້ສົ່ງ 401
            return res.status(401).json({ message: "token Expire", error: err.message });
        }

        // ຖ້າຜ່ານ
        const id = rtoken.id;
        console.log("User ID from token:", id);

        // ໃຊ້ try-catch ຫຼື ກວດ error ໃຫ້ລະອຽດ
        connected.query(queries.category_add, [categoryname], (error, results) => {
            if (error) {
                console.error("Database Error:", error);
                return res.status(500).json({ message: "ເກີດຂໍ້ຜິດພາດທາງ Database" });
            }

            // ກວດສອບ results (ຂຶ້ນກັບວ່າໃຊ້ pg ຫຼື mysql2)
            if (results.rowCount > 0 || results.affectedRows > 0) {
                res.status(200).json("ເພີ້ມຂໍ້ມູນສຳເລັດ");
            } else {
                res.status(400).json("ບໍ່ສາມາດເພີ້ມຂໍ້ມູນໄດ້");
            }
        });
    });
};


const category_show = (request, respond) => {

    jwt.verify(request.token, secretKey, (err, rtoken) => {
        if(err) {
            respond.status(200).json("token Expire");
            }else{
                const id = rtoken.id;
                console.log(id);

                connected.query(queries.category_show, (error, results)=>{
                    if(error) throw error;
                    if(results.rowCount === 0 ){
                        respond.status(200).json("ບໍ່ມີຂໍ້ມູນ");
                    }

                    respond.status(200).json(results.rows);
                });
            }
    });

}

const asset_update = (request, respond) => {
  
}

module.exports = {
    addcategory,
    category_show,
}