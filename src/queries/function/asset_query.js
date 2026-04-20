const check_assetcode = "SELECT * FROM assets WHERE asset_code = $1";
const add_asset = "insert into assets(asset_code, asset_name, category, model, color, brand, serial_number, vendor, pur_date, remark, special, price, add_by)values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)";
const update_asset = "update assets SET asset_name  = $1, category = $2, model = $3, color = $4, brand = $5, serial_number = $6, vendor = $7, pur_date  = $8, remark = $9, special = $10, price = $11 Where asset_code = $12";


module.exports = {
    check_assetcode,
    add_asset,
    update_asset,
};