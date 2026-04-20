const check_user = "SELECT * FROM users WHERE username = $1";
const add_user = "insert into users(full_name,username,passwords,roles,depart_id,add_by)values($1,$2,$3,$4,$5,$6)";


module.exports = {
    check_user,
    add_user
};