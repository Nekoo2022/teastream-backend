import { SponsorshipPlan, User } from '@/prisma/generated';
import { SessionMetadata } from '@/src/shared/types/session-metadata.type';

export const MESSAGES = {
  welcome:
    `<b>👏 Добро пожаловать в TeaStream Вот!</b>\n\n` +
    `Чтобы получать уведомления и улучшить ваш опыт использования платформы, давайте свяжем ваш Telegram аккаунт с TeaStream.\n\n` +
    `Нажмите на кнопку ниже и перейдите в раздел <b>Уведомления</b>, чтобы завершить настройку.`,
  authSuccess: `🎉 Вы успешно авторизовались и Telegram аккаунт связан с TeaStream!\n\n`,
  invalidToken: '❌ Недействительный или просроченный токен.',
  profile: (user: User, followersCount: number) => {
    return (
      `<b>👤 Провиль пользователя:</b>\n\n` +
      `👤 Имя пользователя: <b>${user.username}</b>\n` +
      `📧 Email: <b>${user.email}</b>\n` +
      `👥 Количество подписчиков: <b>${followersCount}</b>\n` +
      `ℹ️ О себе: <b>${user.bio || 'Не указано'}</b>\n\n` +
      `⚙️ Нажмите на кнопку ниже, чтобы перейти к настройкам профиля`
    );
  },
  follows: (user: User) => {
    return `<a href='https://teastream.ru/${user.username}'>${user.username}</a>`;
  },
  resetPassword: (token: string, metadata: SessionMetadata) => {
    return (
      `<b>🔒 Сброс пароля</b>\n\n` +
      `Вы запросили сброс пароля для вашей учетной записи на платформе <b>TeaStream</b>.\n\n` +
      `Чтобы создать новый пароль, пожалуйста, перейдите по следующей ссылке:\n\n` +
      `<b><a href='https://teastream.ru/account/recovery/${token}'>Сбросить пароль</a></b>\n\n` +
      `<b>📅 Дата запроса:</b> ${new Date().toLocaleDateString()} в ${new Date().toLocaleTimeString()}\n\n` +
      `<b>💻 Информация о запросе:</b>\n\n` +
      `<b>📍 Расположение:</b> ${metadata.location.country}, ${metadata.location.city}\n` +
      `<b>📱 Операционная система:</b> ${metadata.device.os}\n` +
      `<b>🌐 Браузер:</b> ${metadata.device.browser}\n` +
      `<b>🌐 IP-адрес:</b> ${metadata.ip}\n\n` +
      `Если вы не делали этот запрос, просто проигнорируйте это сообщение.\n\n` +
      `Спасибо за использование <b>Teastream</b>! 🚀`
    );
  },
  deactivate: (token: string, metadata: SessionMetadata) => {
    return (
      `<b>Запрос на деактивацию аккаунта</b>\n\n` +
      `Вы инициировали процесс деактивации ващего аккаунта на платформе <b>TeaStream</b>.\n\n` +
      `Для завершения операции, пожалуйста, подтвердите свой запрос, введя следующий код подтверждения:\n\n` +
      `<b>Код подтверждени: ${token}</b>\n\n` +
      `<b>📅 Дата запроса:</b> ${new Date().toLocaleDateString()} в ${new Date().toLocaleTimeString()}\n\n` +
      `<b>💻 Информация о запросе:</b>\n\n` +
      `<b>📍 Расположение:</b> ${metadata.location.country}, ${metadata.location.city}\n` +
      `<b>📱 Операционная система:</b> ${metadata.device.os}\n` +
      `<b>🌐 Браузер:</b> ${metadata.device.browser}\n` +
      `<b>🌐 IP-адрес:</b> ${metadata.ip}\n\n` +
      `<b>Что произойдет после деактивации?</b>\n\n` +
      `1. Вы автоматически выйдете из системы и потеряете доступ к аккаунту.\n` +
      `2. Если вы не отмените деактивацию в течение 7 дней, ваш аккаунт будет <b>безвозвратно удален</b> со всей вашей информацией, данными и подписками.\n\n` +
      `<b>Обратите внимание: </b> Если в течение 7 дней вы передумаете, вы можете обратиться в нашу поддержку для восстановления доступа к вашему аккаунту до момента его полного удаления.\n\n` +
      `После удаления аккаунта восстановить его будет невозможно, и все данные будут потеряны без возможности восстановления.\n\n` +
      `Если вы передумали, просто проигнорируйте это сообщение. Ваш аккаунт останется активным.\n\n` +
      `Спасибо, что пользуетесь <b>TeaStream</b>! Мы всегда рады видеть вас на нашей платформе и надеемся, что вы останетесь с нами. \n\n` +
      `С уважением, \n` +
      `Команда TeaStream`
    );
  },
  accountDeleted:
    `<b>Ваш аккаунт был полностью удален.</b>\n\n` +
    `Ваш аккаунт был полностью стерт из базы данных TeaStream. Все ваши данные и информация были удалены безвозвратно.\n\n` +
    `Вы больше не будете получать уведомления в Telegram и на почту.\n\n` +
    `Если вы захотите вернуться на платформу, вы можете зарегестрироваться по следующей ссылке:\n` +
    `<b><a href='https://teastream.ru/account/create'>Зарегестрироваться на TeaStream</a></b>.\n\n` +
    `С уважением, \n` +
    `Команда TeaStream`,
  streamStart: (channel: User) =>
    `<b>📡 На канале ${channel.displayName} началась трансляция!</b>\n\n` +
    `Смотрите здесь: <a href="https://teastream.ru/${channel.username}">Перейти к трансляции</a>`,
  newFollowing: (follower: User, followersCount: number) =>
    `<b>У вас новый подписчик!</b>\n\nЭто пользователь <a href="https://teastream.ru/${follower.username}">${follower.displayName}</a>\n\nИтоговое количество подписчиков на вашем канале: ${followersCount}`,
  newSponsorship: (plan: SponsorshipPlan, sponsor: User) =>
    `<b>🎉 Новый спонсор!</b>\n\n` +
    `Вы получили новое спонсорство на план <b>${plan.title}</b>.\n` +
    `💰 Сумма: <b>${plan.price} ₽</b>\n` +
    `👤 Спонсор: <a href="https://teastream.ru/${sponsor.username}">${sponsor.displayName}</a>\n` +
    `📅 Дата оформления: <b>${new Date().toLocaleDateString()} в ${new Date().toLocaleTimeString()}</b>`,
  enableTwoFactor:
    `🔐 Обеспечьте свою безопасность!\n\n` +
    `Включите двухфакторную аутентификацию в <a href="https://teastream.ru/dashboard/settings">настройках аккаунта</a>.`,
  verifyChannel:
    `<b>🎉 Поздравляем! Ваш канал верифицирован</b>\n\n` +
    `Мы рады сообщить, что ваш канал теперь верифицирован, и вы получили официальный значок.\n\n` +
    `Значок верификации подтверждает подлинность вашего канала и улучшает доверие зрителей.\n\n` +
    `Спасибо, что вы с нами и продолжаете развивать свой канал вместе с TeaStream!`,
};
