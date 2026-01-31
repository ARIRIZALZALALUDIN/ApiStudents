const request = require('supertest');
const app = require('../index'); 
const db = require('../config/connection'); // PERBAIKAN 1: Sesuaikan nama file jadi connection

// Sesuaikan variabel koneksi
const conn = db; 

describe('SiswaController', () => {

    // --- TEST 1: GET /siswa ---
    describe('GET /siswa', () => {
        test('should get list of siswa', async () => {
            const response = await request(app).get('/siswa');
            expect(response.statusCode).toBe(200);
            expect(response.body).toHaveProperty('status', true);
        });
    });

    // --- TEST 2: POST /siswa ---
    describe('POST /siswa', () => {
        test('should insert new siswa', async () => {
            const response = await request(app)
                .post('/siswa')
                // PERBAIKAN 2: Menggunakan .query() karena Controller Anda pakai req.query
                .query({  
                    nama: 'Andri',
                    umur: 20,
                    alamat: 'Jl. Cibolang Kaler 21',
                });
            
            expect(response.statusCode).toBe(200);
            expect(response.body).toHaveProperty('status', true);
        });
    });

    // --- TEST 3: PUT /siswa/:id ---
    describe('Update Endpoint', () => {
        let insertedId;

        // Setup: Masukkan data dummy
        beforeAll(async () => {
            const insertQuery = "INSERT INTO tbl_siswa (nama, umur, alamat) VALUES ('Samsul', 30, 'Solo')";
            const result = await new Promise((resolve, reject) => {
                conn.query(insertQuery, (err, result) => {
                    if (err) return reject(err);
                    resolve(result);
                });
            });
            insertedId = result.insertId;
        });

        // Cleanup: Hapus data dummy
        afterAll(async () => {
            const deleteQuery = `DELETE FROM tbl_siswa WHERE id = ${insertedId}`;
            await new Promise((resolve, reject) => {
                conn.query(deleteQuery, (err, result) => {
                    if (err) return reject(err);
                    resolve(result);
                });
            });
        });

        it('should update a student', async () => {
            const updatedData = {
                nama: 'Alun',
                umur: 20,
                alamat: 'Malang'
            };

            const response = await request(app)
                .put(`/siswa/${insertedId}`)
                // PERBAIKAN 3: Menggunakan .query() agar sesuai Controller Anda
                .query(updatedData); 

            expect(response.statusCode).toBe(200);
            expect(response.body).toHaveProperty('status', true);

            // Verifikasi ke database
            const selectQuery = `SELECT * FROM tbl_siswa WHERE id = ${insertedId}`;
            const selectResult = await new Promise((resolve, reject) => {
                conn.query(selectQuery, (err, result) => {
                    if (err) return reject(err);
                    resolve(result);
                });
            });

            expect(selectResult.length).toBe(1);
            expect(selectResult[0].nama).toBe(updatedData.nama);
        });
    });

    // --- TEST 4: DELETE /siswa/:id ---
    describe('SiswaController Delete', () => {
        let insertedId;

        beforeAll(async () => {
            const insertQuery = "INSERT INTO tbl_siswa (nama, umur, alamat) VALUES ('Test', 25, 'Test')";
            const result = await new Promise((resolve, reject) => {
                conn.query(insertQuery, (err, result) => {
                    if (err) return reject(err);
                    resolve(result);
                });
            });
            insertedId = result.insertId;
        });

        it('should delete a student', async () => {
            const response = await request(app).delete(`/siswa/${insertedId}`);
            expect(response.body).toHaveProperty('status', true);

            const selectQuery = `SELECT * FROM tbl_siswa WHERE id = ${insertedId}`;
            const selectResult = await new Promise((resolve, reject) => {
                conn.query(selectQuery, (err, result) => {
                    if (err) return reject(err);
                    resolve(result);
                });
            });

            expect(selectResult.length).toBe(0);
        });
        
        afterAll((done) => {
            conn.end(); 
            done();
        });
    });
});