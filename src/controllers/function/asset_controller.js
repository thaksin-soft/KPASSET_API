const request = require("express/lib/request");
const bcrypt = require('bcrypt');
const connected = require('../../../setting/connect');
const queries = require('../../queries/function/asset_query');
const { response } = require("express");
const multer = require('multer');
const path = require('path');


const storage = multer.diskStorage({
    destination: function (request, file, cb){
        cb(null, './uploads')
    },

    filename: function (req, file, cb) {
        // ຕັ້ງຊື່ໄຟລ໌ແບບບໍ່ໃຫ້ຊ້ຳ: asset-ເວລາ-ຕົວເລກສຸ່ມ.ນາມສະກຸນ
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'asset-' + uniqueSuffix + path.extname(file.originalname));
    }
});


const upload = multer({ 
    storage: storage,
    limits: { fileSize: 1024 * 1024 * 5 } // ຈຳກັດ 5MB
});



// --- 2. ຟັງຊັນເພີ່ມຂໍ້ມູນ (Asset Insert) ---
const asset_insert = async (request, response) => {
    const { 
        asset_code, asset_name, category, model, color, brand, serial_number, 
        vendor, pur_date, remark, special, price, add_by 
    } = request.body;

    try {
        // ກວດສອບລະຫັດຊັບສິນຊ້ຳ
        const check_assetcode = await connected.query(queries.check_assetcode, [asset_code]);
        if (check_assetcode.rows.length > 0) {
            return response.status(400).send("ລະຫັດນີ້ມີໃນລະບົບແລ້ວ");
        }

        // ກວດສອບວ່າຮູບຖືກສົ່ງມາຫຼືບໍ່
        const imageName = request.file ? request.file.filename : null;

        // ເພີ່ມຂໍ້ມູນ (ຢ່າລືມໄປເພີ່ມ Column 'image' ແລະ parameter $14 ໃນ queries.add_asset ຂອງເຈົ້າ)
        await connected.query(queries.add_asset, [
            asset_code, asset_name, category, model, color, brand, 
            serial_number, vendor, pur_date, remark, special, price, add_by, imageName
        ]);

        response.send("ເພີ້ມຂໍ້ມູນຊັບສິນສຳເລັດ");

    } catch (error) {
        console.error("Asset Error:", error.message);
        response.status(500).send("ເກີດຂໍ້ຜິດພາດ: " + error.message);
    }
};

// --- 3. ຟັງຊັນແກ້ໄຂຂໍ້ມູນ (Asset Update) ---
const Asset_update = async (request, response) => {
    const { 
        asset_code, asset_name, category, model, color, brand, 
        serial_number, vendor, pur_date, remark, special, price 
    } = request.body;

    try {
        const check_assetcode = await connected.query(queries.check_assetcode, [asset_code]);
        if (check_assetcode.rows.length == 0) {
            return response.status(404).send("ບໍ່ພົບຊັບສິນລະຫັດນີ້ຢູ່ໃນລະບົບ");
        }

        // ຖ້າມີການອັບເດດຮູບໃໝ່ (Option)
        let imageName = check_assetcode.rows[0].image; // ໃຊ້ຮູບເກົ່າໄວ້ກ່ອນ
        if (request.file) {
            imageName = request.file.filename; // ຖ້າມີຮູບໃໝ່ສົ່ງມາ ກໍປ່ຽນເປັນຊື່ໃໝ່
        }

        await connected.query(queries.update_asset, [
            asset_name, category, model, color, brand, 
            serial_number, vendor, pur_date, remark, special, price, asset_code
        ]);
        
        response.send("ແກ້ໄຂຂໍ້ມູນສຳເລັດ");

    } catch (error) {
        console.error("Asset Error:", error.message);
        response.status(500).send("ເກີດຂໍ້ຜິດພາດ: " + error.message);
    }
};

// --- 4. ສົ່ງອອກທັງໝົດ ---
module.exports = {
    asset_insert,
    Asset_update,
    upload // ສົ່ງ upload ອອກໄປໃຫ້ Route ໃຊ້
}