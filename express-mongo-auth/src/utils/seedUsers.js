import userRepository from '../repositories/UserRepository.js';
import roleRepository from '../repositories/RoleRepository.js';
import bcrypt from 'bcrypt';

export default async function seedUsers() {
    const users = await userRepository.getAll();
    const hasAdmin = users.some(u => (u.roles || []).some(r => r.name === 'admin'));
    if (hasAdmin) return;

    // Crear usuario admin por defecto
    const adminRole = await roleRepository.findByName('admin') || await roleRepository.create({ name: 'admin' });
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS ?? '10', 10);
    const hashed = await bcrypt.hash('Admin#123', saltRounds);

    try {
        await userRepository.create({
            email: 'admin@example.com',
            password: hashed,
            name: 'Admin',
            lastName: 'Default',
            phoneNumber: '000000000',
            birthdate: new Date('1990-01-01'),
            url_profile: '',
            address: '',
            roles: [adminRole._id]
        });
        console.log('Seeded admin user: admin@example.com / Admin#123');
    } catch (err) {
        console.error('Error seeding admin user:', err.message || err);
    }
}
