const request = require("express/lib/request");
const bcrypt = require('bcrypt');
const connected = require('../../../setting/connect');
const queries = require('../../queries/function/register_query');

const register_user = async (request, respond) => {
    const { full_name, user_name, user_password, role, depart, add_by } = request.body;

    try {
        // 2. ກວດສອບ User ເກົ່າກ່ອນ (ໃຊ້ $1 ແລະ results.rows.length)
        const checkResult = await connected.query(queries.check_user, [user_name]);
        
        if (checkResult.rows.length > 0) {
            return respond.send("ຜູ້ໃຊ້ນີ້ມີໃນລະບົບແລ້ວ");
        }

        // 3. ເຂົ້າລະຫັດ Password (SaltRounds = 10 ແມ່ນມາດຕະຖານ)
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(user_password, saltRounds);

        // 4. ບັນທຶກຂໍ້ມູນ (ໃຊ້ hashedPassword ແທນ user_password)
        await connected.query(queries.add_user, [
            full_name, 
            user_name, 
            hashedPassword, // ສົ່ງລະຫັດທີ່ເຂົ້າແລ້ວໄປຫາ $3
            role, 
            depart, 
            add_by
        ]);

        respond.send("ລົງທະບຽນສຳເລັດ ແລະ ເຂົ້າລະຫັດປອດໄພແລ້ວ");

    } catch (error) {
        console.error("Register Error:", error.message);
        respond.status(500).send("ເກີດຂໍ້ຜິດພາດ: " + error.message);
    }
};

module.exports = {
    register_user,
}