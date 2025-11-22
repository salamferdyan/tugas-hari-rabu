const express = require('express');
const cors = require('cors');
const {sequelize} = require('./models');

const authRoute = require('./routes/authRoute');
const itemRoutes = require('./routes/itemsRoute');
const postRoutes = require('./routes/postsRoute');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.use('/auth', authRoute);
app.use('/items', itemRoutes);
app.use('/posts', postRoutes);

const PORT = 3000;

sequelize.authenticate()
.then(async () => {
    console.log('Database Tersambung........');
    
    // Sinkronisasi database - buat tabel jika belum ada
    await sequelize.sync({ alter: true });
    console.log('Database synchronized - Tabel posts sudah dibuat');
    
    app.listen(PORT, () => {
        console.log(`Server berjalan di port ${PORT}`);
        console.log(`Available endpoints:`);
        console.log(`- http://localhost:${PORT}/auth (login, register)`);
        console.log(`- http://localhost:${PORT}/items (CRUD Items)`);
        console.log(`- http://localhost:${PORT}/posts (CRUD Posts)`);
    })
})
.catch(err => {
    console.error('Database tidak tersambung:', err);
});