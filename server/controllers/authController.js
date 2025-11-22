const { User } = require('../models');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, 'jwt_key', { expiresIn: '30d' });
};

// REGISTER
exports.register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ message: "Semua field wajib diisi" });
        }

        const userExists = await User.findOne({ where: { email } });
        if (userExists) {
            return res.status(400).json({ message: 'Email telah digunakan' });
        }

        // ❗ JANGAN hash password di sini — model sudah melakukan hashing otomatis
        const user = await User.create({
            username,
            email,
            password
        });

        res.status(201).json({
            id: user.id,
            username: user.username,
            email: user.email,
            token: generateToken(user.id)
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// LOGIN
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email dan password wajib diisi" });
        }

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(401).json({ message: 'Email belum terdaftar' });
        }

        // Gunakan bcrypt.compare atau method validPassword()
        const isMatch = await bcrypt.compare(password, user.password);
        // Atau: const isMatch = await user.validPassword(password);

        if (!isMatch) {
            return res.status(401).json({ message: 'Password anda salah' });
        }

        res.status(200).json({
            id: user.id,
            username: user.username,
            email: user.email,
            token: generateToken(user.id)
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET PROFILE
exports.getProfile = async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id, {
            attributes: { exclude: ['password'] }
        });

        res.json(user);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
