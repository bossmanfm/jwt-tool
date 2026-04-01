const { Command } = require('commander');
const chalk = require('chalk');

const program = new Command();

function decodeJWT(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('Invalid JWT format');
    
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString());
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString());
    const signature = parts[2];
    
    return { header, payload, signature };
  } catch (error) {
    throw new Error('Failed to decode JWT: ' + error.message);
  }
}

program
  .name('jwt')
  .description('JWT decoder and validator')
  .version('1.0.0');

program
  .command('decode <token>')
  .description('Decode JWT token')
  .action((token) => {
    try {
      const decoded = decodeJWT(token);
      
      console.log(chalk.cyan('\n📋 JWT Header:'));
      console.log(JSON.stringify(decoded.header, null, 2));
      
      console.log(chalk.cyan('\n📄 JWT Payload:'));
      console.log(JSON.stringify(decoded.payload, null, 2));
      
      // Check expiration
      if (decoded.payload.exp) {
        const expDate = new Date(decoded.payload.exp * 1000);
        const now = new Date();
        const expired = expDate < now;
        
        console.log(chalk.cyan('\n⏰ Expiration:'));
        console.log(`Expires: ${expDate.toISOString()}`);
        console.log(expired ? chalk.red('Status: EXPIRED') : chalk.green('Status: Valid'));
      }
      
      console.log();
    } catch (error) {
      console.log(chalk.red(`❌ ${error.message}`));
    }
  });

program
  .command('validate <token>')
  .description('Check if JWT is valid (not expired)')
  .action((token) => {
    try {
      const decoded = decodeJWT(token);
      
      if (!decoded.payload.exp) {
        console.log(chalk.yellow('⚠️  No expiration claim'));
        return;
      }
      
      const expDate = new Date(decoded.payload.exp * 1000);
      const now = new Date();
      
      if (expDate < now) {
        console.log(chalk.red('❌ Token is EXPIRED'));
        console.log(`Expired: ${expDate.toISOString()}`);
      } else {
        console.log(chalk.green('✅ Token is VALID'));
        console.log(`Expires: ${expDate.toISOString()}`);
      }
    } catch (error) {
      console.log(chalk.red(`❌ Invalid token: ${error.message}`));
    }
  });

program
  .command('payload <token>')
  .description('Show only payload')
  .action((token) => {
    try {
      const decoded = decodeJWT(token);
      console.log(JSON.stringify(decoded.payload, null, 2));
    } catch (error) {
      console.log(chalk.red(`❌ ${error.message}`));
    }
  });

program.parse();
