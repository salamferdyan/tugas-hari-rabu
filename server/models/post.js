// backend/models/post.js
module.exports = (sequelize, DataTypes) => {
    const Post = sequelize.define('Post', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        title: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                notEmpty: {
                    msg: 'Judul tidak boleh kosong'
                }
            }
        },
        content: {
            type: DataTypes.TEXT,
            allowNull: false,
            validate: {
                notEmpty: {
                    msg: 'Konten tidak boleh kosong'
                }
            }
        },
        category: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                notEmpty: {
                    msg: 'Kategori tidak boleh kosong'
                },
                isIn: {
                    args: [['Technology', 'Lifestyle', 'Business', 'Education', 'Entertainment']],
                    msg: 'Kategori tidak valid'
                }
            }
        },
        author: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                notEmpty: {
                    msg: 'Penulis tidak boleh kosong'
                }
            }
        }
    }, {
        tableName: 'posts',
        timestamps: true
    });

    return Post;
};
