const Discord = require('discord.js');
const { REST } = require('@discordjs/rest');
const { Routes } = require('discord-api-types/v10');

const client = new Discord.Client({
    intents: [
        Discord.GatewayIntentBits.Guilds,
        Discord.GatewayIntentBits.GuildMessages,
        Discord.GatewayIntentBits.MessageContent,
        Discord.GatewayIntentBits.GuildMembers,
        Discord.GatewayIntentBits.GuildVoiceStates,
        Discord.GatewayIntentBits.GuildPresences
    ]
});

// Sistema de dados
const db = {
    blacklist: new Map(),
    registros: new Map(),
    avisos: new Map(),
    saldos: new Map(),
    vips: new Map(),
    vipsFamilia: new Map(),
    primeiraDama: new Map(),
    tempoCalls: new Map(),
    daily: new Map(),
    afk: new Map(),
    castigos: new Map(),
    prisoes: new Map(),
    staffPontos: new Map(),
    musicQueue: new Map()
};

// Definir todos os Slash Commands
const commands = [
    // ===== PRINCIPAL =====
    {
        name: 'menu',
        description: '📋 Ver todos os comandos disponíveis'
    },
    {
        name: 'blacklist',
        description: '🚫 Adicionar/remover usuário da blacklist',
        options: [{
            name: 'usuario',
            description: 'Usuário para adicionar/remover',
            type: Discord.ApplicationCommandOptionType.User,
            required: true
        }]
    },
    {
        name: 'registrar',
        description: '📝 Registrar um usuário',
        options: [
            {
                name: 'usuario',
                description: 'Usuário para registrar',
                type: Discord.ApplicationCommandOptionType.User,
                required: true
            },
            {
                name: 'nome',
                description: 'Nome completo',
                type: Discord.ApplicationCommandOptionType.String,
                required: true
            }
        ]
    },
    {
        name: 'registros',
        description: '📝 Ver registro de um usuário',
        options: [{
            name: 'usuario',
            description: 'Usuário para ver registro',
            type: Discord.ApplicationCommandOptionType.User,
            required: false
        }]
    },
    {
        name: 'perm',
        description: '🔐 Ver permissões de um usuário',
        options: [{
            name: 'usuario',
            description: 'Usuário para ver permissões',
            type: Discord.ApplicationCommandOptionType.User,
            required: false
        }]
    },
    
    // ===== MODERAÇÃO =====
    {
        name: 'ban',
        description: '🔨 Banir um usuário',
        options: [
            {
                name: 'usuario',
                description: 'Usuário para banir',
                type: Discord.ApplicationCommandOptionType.User,
                required: true
            },
            {
                name: 'motivo',
                description: 'Motivo do banimento',
                type: Discord.ApplicationCommandOptionType.String,
                required: false
            }
        ]
    },
    {
        name: 'kick',
        description: '👢 Expulsar um usuário',
        options: [
            {
                name: 'usuario',
                description: 'Usuário para expulsar',
                type: Discord.ApplicationCommandOptionType.User,
                required: true
            },
            {
                name: 'motivo',
                description: 'Motivo da expulsão',
                type: Discord.ApplicationCommandOptionType.String,
                required: false
            }
        ]
    },
    {
        name: 'mute',
        description: '🔇 Mutar um usuário temporariamente',
        options: [
            {
                name: 'usuario',
                description: 'Usuário para mutar',
                type: Discord.ApplicationCommandOptionType.User,
                required: true
            },
            {
                name: 'tempo',
                description: 'Tempo (ex: 10m, 1h, 1d)',
                type: Discord.ApplicationCommandOptionType.String,
                required: true
            },
            {
                name: 'motivo',
                description: 'Motivo do mute',
                type: Discord.ApplicationCommandOptionType.String,
                required: false
            }
        ]
    },
    {
        name: 'unmute',
        description: '🔊 Desmutar um usuário',
        options: [{
            name: 'usuario',
            description: 'Usuário para desmutar',
            type: Discord.ApplicationCommandOptionType.User,
            required: true
        }]
    },
    {
        name: 'clear',
        description: '🧹 Deletar mensagens',
        options: [{
            name: 'quantidade',
            description: 'Quantidade de mensagens (1-100)',
            type: Discord.ApplicationCommandOptionType.Integer,
            required: true,
            minValue: 1,
            maxValue: 100
        }]
    },
    {
        name: 'aviso',
        description: '⚠️ Dar aviso a um usuário',
        options: [
            {
                name: 'usuario',
                description: 'Usuário para avisar',
                type: Discord.ApplicationCommandOptionType.User,
                required: true
            },
            {
                name: 'motivo',
                description: 'Motivo do aviso',
                type: Discord.ApplicationCommandOptionType.String,
                required: true
            }
        ]
    },
    {
        name: 'lavisos',
        description: '📋 Ver avisos de um usuário',
        options: [{
            name: 'usuario',
            description: 'Usuário para ver avisos',
            type: Discord.ApplicationCommandOptionType.User,
            required: false
        }]
    },
    {
        name: 'lock',
        description: '🔒 Bloquear canal'
    },
    {
        name: 'unlock',
        description: '🔓 Desbloquear canal'
    },
    {
        name: 'addcargo',
        description: '➕ Adicionar cargo a um usuário',
        options: [
            {
                name: 'usuario',
                description: 'Usuário',
                type: Discord.ApplicationCommandOptionType.User,
                required: true
            },
            {
                name: 'cargo',
                description: 'Cargo para adicionar',
                type: Discord.ApplicationCommandOptionType.Role,
                required: true
            }
        ]
    },
    {
        name: 'removecargo',
        description: '➖ Remover cargo de um usuário',
        options: [
            {
                name: 'usuario',
                description: 'Usuário',
                type: Discord.ApplicationCommandOptionType.User,
                required: true
            },
            {
                name: 'cargo',
                description: 'Cargo para remover',
                type: Discord.ApplicationCommandOptionType.Role,
                required: true
            }
        ]
    },
    {
        name: 'admsaldo',
        description: '💰 Adicionar saldo a um usuário',
        options: [
            {
                name: 'usuario',
                description: 'Usuário',
                type: Discord.ApplicationCommandOptionType.User,
                required: true
            },
            {
                name: 'valor',
                description: 'Quantidade de moedas',
                type: Discord.ApplicationCommandOptionType.Integer,
                required: true
            }
        ]
    },
    {
        name: 'membros',
        description: '👥 Ver informações dos membros'
    },
    
    // ===== USUÁRIO =====
    {
        name: 'avatar',
        description: '🖼️ Ver avatar de um usuário',
        options: [{
            name: 'usuario',
            description: 'Usuário',
            type: Discord.ApplicationCommandOptionType.User,
            required: false
        }]
    },
    {
        name: 'banner',
        description: '🎨 Ver banner de um usuário',
        options: [{
            name: 'usuario',
            description: 'Usuário',
            type: Discord.ApplicationCommandOptionType.User,
            required: false
        }]
    },
    {
        name: 'user',
        description: '👤 Ver informações de um usuário',
        options: [{
            name: 'usuario',
            description: 'Usuário',
            type: Discord.ApplicationCommandOptionType.User,
            required: false
        }]
    },
    {
        name: 'carteira',
        description: '💳 Ver saldo de um usuário',
        options: [{
            name: 'usuario',
            description: 'Usuário',
            type: Discord.ApplicationCommandOptionType.User,
            required: false
        }]
    },
    {
        name: 'daily',
        description: '🎁 Coletar recompensa diária'
    },
    {
        name: 'afk',
        description: '💤 Ficar AFK',
        options: [{
            name: 'motivo',
            description: 'Motivo do AFK',
            type: Discord.ApplicationCommandOptionType.String,
            required: false
        }]
    },
    {
        name: 'player',
        description: '👤 Ver perfil completo',
        options: [{
            name: 'usuario',
            description: 'Usuário',
            type: Discord.ApplicationCommandOptionType.User,
            required: false
        }]
    },
    
    // ===== VIP =====
    {
        name: 'addvip',
        description: '👑 Adicionar VIP a um usuário',
        options: [
            {
                name: 'usuario',
                description: 'Usuário',
                type: Discord.ApplicationCommandOptionType.User,
                required: true
            },
            {
                name: 'dias',
                description: 'Quantidade de dias',
                type: Discord.ApplicationCommandOptionType.Integer,
                required: true
            }
        ]
    },
    {
        name: 'removevip',
        description: '❌ Remover VIP de um usuário',
        options: [{
            name: 'usuario',
            description: 'Usuário',
            type: Discord.ApplicationCommandOptionType.User,
            required: true
        }]
    },
    {
        name: 'vip',
        description: '👑 Ver status VIP',
        options: [{
            name: 'usuario',
            description: 'Usuário',
            type: Discord.ApplicationCommandOptionType.User,
            required: false
        }]
    },
    {
        name: 'listarvips',
        description: '📋 Listar todos os VIPs'
    },
    
    // ===== RANKING =====
    {
        name: 'rank',
        description: '📊 Ver seu ranking',
        options: [{
            name: 'usuario',
            description: 'Usuário',
            type: Discord.ApplicationCommandOptionType.User,
            required: false
        }]
    },
    {
        name: 'leaderboard',
        description: '🏆 Ver ranking de saldo'
    },
    {
        name: 'trank',
        description: '⏱️ Ranking de tempo em call'
    },
    
    // ===== TEMPO EM CALL =====
    {
        name: 'tempocall',
        description: '⏱️ Ver tempo em call',
        options: [{
            name: 'usuario',
            description: 'Usuário',
            type: Discord.ApplicationCommandOptionType.User,
            required: false
        }]
    },
    
    // ===== MÚSICA =====
    {
        name: 'play',
        description: '🎵 Tocar música',
        options: [{
            name: 'musica',
            description: 'Nome ou link da música',
            type: Discord.ApplicationCommandOptionType.String,
            required: true
        }]
    },
    {
        name: 'skip',
        description: '⏭️ Pular música'
    },
    {
        name: 'stop',
        description: '⏹️ Parar música'
    },
    {
        name: 'fila',
        description: '📋 Ver fila de músicas'
    },
    {
        name: 'pause',
        description: '⏸️ Pausar música'
    },
    {
        name: 'resume',
        description: '▶️ Retomar música'
    },
    
    // ===== OUTROS =====
    {
        name: 'ping',
        description: '🏓 Ver latência do bot'
    },
    {
        name: 'serverinfo',
        description: '📊 Ver informações do servidor'
    },
    {
        name: 'embed',
        description: '📝 Criar embed',
        options: [
            {
                name: 'titulo',
                description: 'Título do embed',
                type: Discord.ApplicationCommandOptionType.String,
                required: true
            },
            {
                name: 'descricao',
                description: 'Descrição do embed',
                type: Discord.ApplicationCommandOptionType.String,
                required: true
            }
        ]
    }
];

// Funções auxiliares
function getEmbed(title, description, color = '#0099ff') {
    return new Discord.EmbedBuilder()
        .setTitle(title)
        .setDescription(description)
        .setColor(color)
        .setTimestamp();
}

function parseDuration(str) {
    const match = str.match(/(\d+)([smhd])/);
    if (!match) return 60000;
    const valor = parseInt(match[1]);
    const unidade = match[2];
    const multiplicadores = { 's': 1000, 'm': 60000, 'h': 3600000, 'd': 86400000 };
    return valor * multiplicadores[unidade];
}

function formatTime(ms) {
    const segundos = Math.floor(ms / 1000);
    const minutos = Math.floor(segundos / 60);
    const horas = Math.floor(minutos / 60);
    const dias = Math.floor(horas / 24);
    
    if (dias > 0) return `${dias}d ${horas % 24}h`;
    if (horas > 0) return `${horas}h ${minutos % 60}m`;
    if (minutos > 0) return `${minutos}m ${segundos % 60}s`;
    return `${segundos}s`;
}

function hasPermission(member, permission) {
    return member.permissions.has(Discord.PermissionFlagsBits.Administrator) ||
           member.permissions.has(permission);
}

// Handler de Slash Commands
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const { commandName, options } = interaction;

    try {
        // ===== MENU =====
        if (commandName === 'menu') {
            const embed = getEmbed('📋 Menu de Comandos', 
                '**Moderação:** `/ban` `/kick` `/mute` `/unmute` `/clear` `/aviso` `/lavisos` `/lock` `/unlock` `/addcargo` `/removecargo`\n\n' +
                '**Usuário:** `/avatar` `/banner` `/user` `/carteira` `/daily` `/afk` `/player`\n\n' +
                '**VIP:** `/addvip` `/removevip` `/vip` `/listarvips`\n\n' +
                '**Ranking:** `/rank` `/leaderboard` `/trank`\n\n' +
                '**Tempo:** `/tempocall`\n\n' +
                '**Música:** `/play` `/skip` `/stop` `/fila` `/pause` `/resume`\n\n' +
                '**Outros:** `/ping` `/serverinfo` `/embed` `/registrar` `/registros` `/membros`\n\n' +
                '**Total: 40+ comandos principais!**',
                '#00ff00'
            );
            return interaction.reply({ embeds: [embed] });
        }

        // ===== BLACKLIST =====
        if (commandName === 'blacklist') {
            if (!hasPermission(interaction.member, Discord.PermissionFlagsBits.Administrator)) {
                return interaction.reply({ content: '❌ Sem permissão!', ephemeral: true });
            }
            const user = options.getUser('usuario');
            
            if (db.blacklist.has(user.id)) {
                db.blacklist.delete(user.id);
                return interaction.reply(`✅ ${user.tag} removido da blacklist!`);
            } else {
                db.blacklist.set(user.id, Date.now());
                return interaction.reply(`✅ ${user.tag} adicionado à blacklist!`);
            }
        }

        // ===== REGISTRAR =====
        if (commandName === 'registrar') {
            if (!hasPermission(interaction.member, Discord.PermissionFlagsBits.ManageNicknames)) {
                return interaction.reply({ content: '❌ Sem permissão!', ephemeral: true });
            }
            const user = options.getUser('usuario');
            const nome = options.getString('nome');
            
            db.registros.set(user.id, {
                nome: nome,
                registradoPor: interaction.user.id,
                data: Date.now()
            });
            
            const member = interaction.guild.members.cache.get(user.id);
            await member.setNickname(nome).catch(() => {});
            
            const embed = getEmbed('✅ Usuário Registrado',
                `**Usuário:** ${user.tag}\n**Nome:** ${nome}\n**Registrado por:** ${interaction.user.tag}`,
                '#2ecc71'
            );
            return interaction.reply({ embeds: [embed] });
        }

        // ===== REGISTROS =====
        if (commandName === 'registros') {
            const user = options.getUser('usuario') || interaction.user;
            const registro = db.registros.get(user.id);
            
            if (!registro) {
                return interaction.reply({ content: '❌ Usuário não registrado!', ephemeral: true });
            }
            
            const embed = getEmbed('📝 Registro',
                `**Usuário:** ${user.tag}\n**Nome:** ${registro.nome}\n**Registrado em:** <t:${Math.floor(registro.data/1000)}:F>\n**Registrado por:** <@${registro.registradoPor}>`,
                '#3498db'
            );
            return interaction.reply({ embeds: [embed] });
        }

        // ===== PERM =====
        if (commandName === 'perm') {
            const user = options.getUser('usuario') || interaction.user;
            const member = interaction.guild.members.cache.get(user.id);
            const perms = member.permissions.toArray();
            
            const embed = getEmbed(`🔐 Permissões de ${user.tag}`,
                perms.length > 0 ? perms.slice(0, 20).join(', ') : 'Sem permissões especiais',
                '#3498db'
            );
            return interaction.reply({ embeds: [embed] });
        }

        // ===== BAN =====
        if (commandName === 'ban') {
            if (!hasPermission(interaction.member, Discord.PermissionFlagsBits.BanMembers)) {
                return interaction.reply({ content: '❌ Sem permissão!', ephemeral: true });
            }
            const user = options.getUser('usuario');
            const motivo = options.getString('motivo') || 'Sem motivo';
            
            await interaction.guild.members.ban(user, { reason: motivo });
            
            const embed = getEmbed('🔨 Usuário Banido',
                `**Usuário:** ${user.tag}\n**Motivo:** ${motivo}\n**Por:** ${interaction.user.tag}`,
                '#e74c3c'
            );
            return interaction.reply({ embeds: [embed] });
        }

        // ===== KICK =====
        if (commandName === 'kick') {
            if (!hasPermission(interaction.member, Discord.PermissionFlagsBits.KickMembers)) {
                return interaction.reply({ content: '❌ Sem permissão!', ephemeral: true });
            }
            const user = options.getUser('usuario');
            const motivo = options.getString('motivo') || 'Sem motivo';
            
            const member = interaction.guild.members.cache.get(user.id);
            await member.kick(motivo);
            
            const embed = getEmbed('👢 Usuário Expulso',
                `**Usuário:** ${user.tag}\n**Motivo:** ${motivo}\n**Por:** ${interaction.user.tag}`,
                '#e67e22'
            );
            return interaction.reply({ embeds: [embed] });
        }

        // ===== MUTE =====
        if (commandName === 'mute') {
            if (!hasPermission(interaction.member, Discord.PermissionFlagsBits.ModerateMembers)) {
                return interaction.reply({ content: '❌ Sem permissão!', ephemeral: true });
            }
            const user = options.getUser('usuario');
            const tempo = options.getString('tempo');
            const motivo = options.getString('motivo') || 'Sem motivo';
          
