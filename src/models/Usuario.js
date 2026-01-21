const Database = require('../config/database');

class Usuario {
    constructor() {
        this.database = new Database();
        this.initializeDatabase();
    }

    async initializeDatabase() {
        try {
            await this.database.createPool();
        } catch (error) {
            console.error('Error al inicializar la base de datos en Usuario:', error);
        }
    }

    async obtenerTodos() {
        try {
            const pool = this.database.getPool();
            const [rows] = await pool.execute('SELECT * FROM usuarios');
            return rows;
        } catch (error) {
            console.error('Error al obtener usuarios:', error);
            throw error;
        }
    }

    async obtenerPorId(id) {
        try {
            const pool = this.database.getPool();
            const [rows] = await pool.execute('SELECT * FROM usuarios WHERE id = ?', [id]);
            return rows[0] || null;
        } catch (error) {
            console.error('Error al obtener usuario por ID:', error);
            throw error;
        }
    }

    async obtenerPorEmail(email) {
        try {
            const pool = this.database.getPool();
            const [rows] = await pool.execute('SELECT * FROM usuarios WHERE correo = ?', [email]);
            return rows[0] || null;
        } catch (error) {
            console.error('Error al obtener usuario por email:', error);
            throw error;
        }
    }

    async login(correo, contrasena) {
        try {
            const pool = this.database.getPool();
            const [rows] = await pool.execute(
                'SELECT * FROM usuarios WHERE correo = ? AND contrasena = ?',
                [correo, contrasena]
            );
            return rows[0] || null;
        } catch (error) {
            console.error('Error en login:', error);
            throw error;
        }
    }

    async crear(usuario) {
        try {
            const pool = this.database.getPool();

            // Verificar si el usuario ya existe por correo
            const usuarioExistente = await this.obtenerPorEmail(usuario.correo);
            if (usuarioExistente) {
                throw new Error('El correo ya está registrado');
            }

            // Campos extra añadidos (ajusta según tu formulario)
            const {
                nombre,
                apellido,
                correo,
                contrasena,
                telefono = null,
                direccion = null,
                documento = null,
                fecha_nacimiento = null, // formato YYYY-MM-DD o null
                genero = null,
                rol = 'usuario',
                estado = 1
            } = usuario;

            const [result] = await pool.execute(
                `INSERT INTO usuarios
                (nombre, apellido, correo, contrasena, telefono, direccion, documento, fecha_nacimiento, genero, rol, estado)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [nombre, apellido, correo, contrasena, telefono, direccion, documento, fecha_nacimiento, genero, rol, estado]
            );

            return {
                id: result.insertId,
                nombre,
                apellido,
                correo,
                telefono,
                direccion,
                documento,
                fecha_nacimiento,
                genero,
                rol,
                estado
            };
        } catch (error) {
            console.error('Error al crear usuario:', error);
            throw error;
        }
    }

    async actualizar(id, usuario) {
        try {
            const pool = this.database.getPool();

            // Si intentan cambiar el correo, verificar que no lo tenga otro usuario
            if (usuario.correo) {
                const existente = await this.obtenerPorEmail(usuario.correo);
                if (existente && existente.id !== Number(id)) {
                    throw new Error('El correo ya está en uso por otro usuario');
                }
            }

            // Campos que se pueden actualizar (ajusta según tu formulario)
            const campos = [];
            const params = [];

            const posibles = [
                'nombre',
                'apellido',
                'correo',
                'telefono',
                'direccion',
                'documento',
                'fecha_nacimiento',
                'genero',
                'rol',
                'estado'
            ];

            posibles.forEach((campo) => {
                if (Object.prototype.hasOwnProperty.call(usuario, campo)) {
                    campos.push(`${campo} = ?`);
                    params.push(usuario[campo]);
                }
            });

            // contraseña se maneja por separado solo si se proporciona
            if (usuario.contrasena) {
                campos.push('contrasena = ?');
                params.push(usuario.contrasena);
            }

            if (campos.length === 0) {
                // Nada que actualizar
                return await this.obtenerPorId(id);
            }

            const query = `UPDATE usuarios SET ${campos.join(', ')} WHERE id = ?`;
            params.push(id);

            const [result] = await pool.execute(query, params);

            if (result.affectedRows === 0) {
                throw new Error('Usuario no encontrado');
            }

            return await this.obtenerPorId(id);
        } catch (error) {
            console.error('Error al actualizar usuario:', error);
            throw error;
        }
    }

    async eliminar(id) {
        try {
            const pool = this.database.getPool();
            const [result] = await pool.execute('DELETE FROM usuarios WHERE id = ?', [id]);
            return result.affectedRows > 0;
        } catch (error) {
            console.error('Error al eliminar usuario:', error);
            throw error;
        }
    }
}

module.exports = Usuario;