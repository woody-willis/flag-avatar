const { Client, Intents } = require('discord.js');
const { clientId, guildIds, token } = require('./config.json');
const { SlashCommandBuilder } = require('@discordjs/builders');
const { REST } = require('@discordjs/rest');
const { Routes } = require('discord-api-types/v9');
var Jimp = require('jimp');
var fs = require('fs'),
    request = require('request');

process.on('uncaughtException', function (err) {
  console.log('Caught exception: ', err);
});

var download = function(uri, filename, callback){
  request.head(uri, function(err, res, body){
      if (err) throw err;
    request(uri).pipe(fs.createWriteStream(filename)).on('close', callback);
  });
};

function delete_image(name){
    setTimeout(function(){
        fs.unlink(name+'.png', function(err) {
            if (err) throw err;
        });
    }, 500);
}

function registerSlashCommands() {
    client.guilds.cache.map(guild => guild.id).forEach(function (guildId, index) {
    rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands })
        .then(() => console.log('Successfully registered application commands. ID: ' + guildId))
        .catch(console.error);
  });
  setTimeout(function(){
      registerSlashCommands();
  }, 60000);
}

function updatePresence(clientId) {
    client.user.setActivity("/flagify", {type: "LISTENING"});
}

// Create a new client instance
const client = new Client({ intents: [Intents.FLAGS.GUILDS] });

const commands = [
    new SlashCommandBuilder()
        .setName('flagify')
        .setDescription('Add a flag to your profile picture!')
        .addStringOption(option =>
            option.setName('nation')
                .setDescription('The flag of which nation.')
                .setRequired(false)
                .addChoice('Ukraine', 'ukraine')
                .addChoice('United Kingdom', 'uk')
                .addChoice('Germany', 'germany')
                .addChoice('United States of America', 'america')
                .addChoice('China', 'china')
                .addChoice('Egypt', 'egypt')
                .addChoice('England', 'england')
                .addChoice('France', 'france')
                .addChoice('Kiribati', 'kiribati')
                .addChoice('Poland', 'poland')
                .addChoice('Sweden', 'sweden')
                .addChoice('Vietnam', 'vietnam')
                .addChoice('Belgium', 'belgium')
                .addChoice('Russia', 'russia'))
        .addIntegerOption(option =>
            option.setName('opacity')
                .setDescription('Transparency of the flag.')
                .setRequired(false))
]
	.map(command => command.toJSON());

const rest = new REST({ version: '9' }).setToken(token);

client.once('ready', () => {
	console.log('Ready!');
});
    
client.on('interactionCreate', async interaction => {
	if (!interaction.isCommand()) return;

	const { commandName } = interaction;

	if (commandName === 'flagify') {
        var name = 'temp-'+interaction.user.id;
        var opacity = interaction.options.getInteger('opacity');
        var flagPath = "flags/" + interaction.options.getString('nation') + ".png";
        var ready = true;
        if (opacity == null) {
            opacity = 30;
        } else if (opacity > 100 || opacity < 0) {
            await interaction.reply('Opacity must be between 0 and 100!')
            ready = false;
        }
        if (flagPath == "flags/null.png") {
            flagPath = "flags/ukraine.png"
        }
        if (ready == true) {
        download("https://cdn.discordapp.com/avatars/"+interaction.user.id+"/"+interaction.user.avatar+".png", name+'.png', function(){
            Jimp.read(name+'.png', (err, pfp) => {
                if (err) throw err;
                Jimp.read(flagPath, (err, flag) => {
                    if (err) throw err;
                pfp
                  .resize(128, 128) // resize
                  .composite(flag, 0, 0, {
                    mode: Jimp.BLEND_SOURCE_OVER,
                    opacityDest: 1,
                    opacitySource: opacity / 100
                 })
                  .write(name+'.png'); // save
                });
              });
              setTimeout(function(){
                interaction.reply({files: [name+'.png']});
              }, 200);
              delete_image(name);
        });
        }
	}
});

client.login(token).then(client => {
    updatePresence(client);
    registerSlashCommands()
})
