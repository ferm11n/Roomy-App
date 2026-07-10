import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const connectionString = process.env.DATABASE_URL || 'postgresql://roomy_user:roomy_password@db:5432/roomy?schema=public';
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Iniciando el sembrado de datos (seeding)...');

  // 1. Crear Usuarios de prueba
  const saltRounds = 10;
  const adminPasswordHash = await bcrypt.hash('admin123', saltRounds);
  const recepPasswordHash = await bcrypt.hash('recep123', saltRounds);

  const admin = await prisma.usuario.upsert({
    where: { email: 'admin@roomy.com' },
    update: {},
    create: {
      nombre: 'Administrador Roomy',
      email: 'admin@roomy.com',
      password_hash: adminPasswordHash,
      rol: 'ADMINISTRADOR',
    },
  });

  const recep = await prisma.usuario.upsert({
    where: { email: 'recepcion@empresa.com' }, // Usamos el email del placeholder del login html
    update: {},
    create: {
      nombre: 'Recepcionista Principal',
      email: 'recepcion@empresa.com',
      password_hash: recepPasswordHash,
      rol: 'RECEPCIONISTA',
    },
  });

  console.log('Usuarios creados:');
  console.log(`- Admin: admin@roomy.com / admin123`);
  console.log(`- Recepcionista: recepcion@empresa.com / recep123`);

  // 2. Crear Salas de prueba
  const salasData = [
    {
      nombre: 'Sala de Directorio',
      capacidad: 12,
      descripcion: 'Mesa larga de madera, proyector 4K, Apple TV y sistema de videoconferencia Jabra.',
      esta_activa: true,
    },
    {
      nombre: 'Cabina de Enfoque A',
      capacidad: 2,
      descripcion: 'Espacio acústicamente aislado ideal para llamadas 1-a-1 o trabajo concentrado.',
      esta_activa: true,
    },
    {
      nombre: 'Sala Creativa (Brainstorming)',
      capacidad: 8,
      descripcion: 'Paredes completas de pizarra, sillones puff reconfigurables y TV interactiva.',
      esta_activa: true,
    },
    {
      nombre: 'Auditorio Corporativo',
      capacidad: 45,
      descripcion: 'Gran capacidad, micrófonos inalámbricos, escenario y proyector gigante.',
      esta_activa: true,
    },
  ];

  console.log('Creando salas de prueba...');
  for (const sala of salasData) {
    await prisma.sala.upsert({
      where: { id: `mock-${sala.nombre.toLowerCase().replace(/\s+/g, '-')}` }, // Usar id determinista para upsert
      update: {},
      create: {
        id: `mock-${sala.nombre.toLowerCase().replace(/\s+/g, '-')}`,
        nombre: sala.nombre,
        capacidad: sala.capacidad,
        descripcion: sala.descripcion,
        esta_activa: sala.esta_activa,
      },
    });
  }

  console.log('Sembrado de datos finalizado con éxito.');
}

main()
  .catch((e) => {
    console.error('Error durante el sembrado de datos:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
