const category_add = "INSERT INTO category (categoryname) Values($1)";
const category_show = "Select id, categoryname FROM category";

module.exports = {
category_add,
category_show
}