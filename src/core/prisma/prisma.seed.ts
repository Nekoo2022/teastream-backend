import { Prisma, PrismaClient } from '../../../prisma/generated';
import { BadRequestException, Logger } from '@nestjs/common';
import { CATEGORIES } from './data/categories.data';
import { USERNAMES } from './data/users.data';
import { STREAMTITLES } from './data/stream-titles.data';
import { hash } from 'argon2';

const prisma = new PrismaClient({
  transactionOptions: {
    maxWait: 5000,
    timeout: 10000,
    isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
  },
});

async function main() {
  try {
    Logger.log('Начало заполнения базы данных');

    await prisma.$transaction([
      prisma.user.deleteMany(),
      prisma.socialLink.deleteMany(),
      prisma.stream.deleteMany(),
      prisma.category.deleteMany(),
    ]);

    Logger.log('Данные успешно очищены');

    await prisma.category.createMany({
      data: CATEGORIES,
    });

    Logger.log('Категории успешно созданы');

    const categories = await prisma.category.findMany();

    const categoriesBySlug = Object.fromEntries(
      categories.map((category) => [category.slug, category]),
    );

    await prisma.$transaction(async (tx) => {
      for (const username of USERNAMES) {
        const randomCategory =
          categoriesBySlug[
            Object.keys(categoriesBySlug)[
              Math.floor(Math.random() * Object.keys(categoriesBySlug).length)
            ]
          ];

        const userExist = await tx.user.findUnique({
          where: {
            username,
          },
        });
        if (!userExist) {
          const createdUser = await tx.user.create({
            data: {
              username,
              email: `${username}@gmail.com`,
              displayName: username,
              password: await hash('12345678'),
              avatar: `/channels/${username}.webp`,
              isEmailVerified: true,
              socialLinks: {
                createMany: {
                  data: [
                    {
                      title: 'Telegram',
                      url: `https://t.me${username}`,
                      position: 1,
                    },
                    {
                      title: 'YouTube',
                      url: `https://youtube.com/@${username}`,
                      position: 2,
                    },
                  ],
                },
              },
            },
          });

          const randomTitles = STREAMTITLES[randomCategory.slug];
          const randomTitle =
            randomTitles[Math.floor(Math.random() * randomTitles.length)];

          await tx.stream.create({
            data: {
              title: randomTitle,
              thumbnailUrl: `/streams/${username}.webp`,
              user: {
                connect: {
                  id: createdUser.id,
                },
              },
              category: {
                connect: {
                  id: randomCategory.id,
                },
              },
            },
          });
          Logger.log(
            `Пользователь ${createdUser.username} и его стрим успешно созданы`,
          );
        }
      }
    });

    Logger.log(`Заполнение базы данных прошло успешно`);
  } catch (error) {
    Logger.error(error);
    throw new BadRequestException('Ошибка при заполнении базы данных');
  } finally {
    Logger.log('Заркытие соединения с базой данных...');
    await prisma.$disconnect();
    Logger.log('Соединение с базой данных успешно закрыто');
  }
}

main();
