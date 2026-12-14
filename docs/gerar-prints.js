// Gera os prints do README em docs/screenshots/ a partir do index.html real, com dados de exemplo.
// Requer Playwright:  npm i -D playwright && npx playwright install chromium && node docs/gerar-prints.js
// O relógio do navegador é simulado (sexta, 11/12/2026, 20h) para os horários e a duração ficarem realistas.
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const URL = 'file://' + path.join(__dirname, '..', 'index.html');
const OUT = path.join(__dirname, 'screenshots');
fs.mkdirSync(OUT, { recursive: true });

const JOGADORES = [
  'Ana Souza', 'Bruno Lima', 'Carla Mendes', 'Diego Rocha', 'Eduardo Alves', 'Fernanda Dias',
  'Gabriel Costa', 'Helena Martins', 'Igor Ribeiro', 'Juliana Pires', 'Lucas Ferreira', 'Mariana Lopes',
  'Nicolas Teixeira', 'Olívia Barros', 'Paulo Moreira', 'Rafael Cardoso', 'Sabrina Nunes', 'Thiago Gomes',
  'Vanessa Araújo', 'William Castro', 'Yuri Santana', 'Zeca Monteiro'
];

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' });
  const page = await context.newPage();
  await page.clock.install({ time: new Date('2026-12-11T19:40:00-03:00') });
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));

  const minutos = async n => { for (let i = 0; i < n; i++) await page.clock.fastForward(60000); await page.waitForTimeout(30); };
  const limpar = () => page.evaluate(() => {
    document.querySelectorAll('.toast').forEach(t => t.remove());
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  });
  const shot = async (nome, opts = {}) => {
    if (!opts.toasts) await limpar();
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(OUT, nome + '.png') });
    console.log('✓ ' + nome);
  };
  const fecharModais = async () => { while (await page.locator('.modal').count()) { await page.keyboard.press('Escape'); await page.waitForTimeout(30); } };

  await page.goto(URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();

  // Estrutura de premiação (editor da estrutura padrão, com pré-visualização)
  await page.click('[data-nav=premiacoes]');
  await page.click('[data-action=editar-premiacao]');
  await shot('02-estrutura-premiacao');
  await page.click('[data-action=cancelar-edicao]');

  // Cadastro do torneio
  await page.click('[data-nav=torneios]');
  await page.click('[data-action=novo-torneio]');
  await page.fill('[data-path=nome]', 'Torneio de Sexta');
  await shot('01-cadastro-torneio');
  await page.click('[data-action=salvar-torneio]');

  // Inscrição de jogadores (B)
  await page.click('[data-action=abrir-torneio]');
  await page.waitForSelector('#painel');
  await page.keyboard.press('b');
  for (let i = 0; i < JOGADORES.length; i++) {
    const campo = page.locator('.modal input[data-campo=nome]').last();
    await campo.fill(JOGADORES[i]);
    if (i < JOGADORES.length - 1) await campo.press('Enter');
  }
  await page.evaluate(() => document.querySelectorAll('.modal, .modal *').forEach(el => { if (el.scrollTop) el.scrollTop = 0; }));
  await shot('03-inscricao-jogadores');
  await page.click('[data-m=confirmar]');
  await fecharModais();

  // Sorteio das mesas (T)
  await page.keyboard.press('t');
  await page.click('[data-m=sortear]');
  await shot('04-sorteio-mesas');
  await fecharModais();

  // Início às 20h
  await minutos(20);
  await page.click('[data-action=iniciar-torneio]');
  await page.click('[data-m=sim]');
  await fecharModais();

  const rebuy = async (nome, tirar) => {
    await page.keyboard.press('r');
    await page.fill('.modal input[data-campo=busca]', nome);
    await page.locator('.modal [data-m=sel]').first().click();
    await page.check('.modal input[data-campo=conf]');
    if (tirar) await shot('06-rebuy');
    await page.click('[data-m=confirmar]');
    await fecharModais();
  };
  const eliminar = async (nome, tirar) => {
    await page.keyboard.press('x');
    await page.fill('.modal input[data-campo=busca]', nome);
    await page.locator('.modal [data-m=sel]').first().click();
    if (tirar) await shot('08-eliminacao');
    await page.click('[data-m=confirmar]');
    await page.waitForTimeout(50);
  };

  await minutos(14); await rebuy('Bruno');
  await minutos(17); await rebuy('Igor');
  await minutos(12); await eliminar('Zeca');
  await minutos(9); await rebuy('Sabrina', true);
  await minutos(13); await eliminar('Yuri');
  await minutos(6); await fecharModais(); // nível 4 em andamento
  await page.waitForTimeout(400);
  await shot('05-painel-ao-vivo');

  // Break: add-on
  await minutos(10); await fecharModais();
  await page.keyboard.press('a');
  const caixas = page.locator('.modal input[type=checkbox][data-id]');
  for (let i = 0; i < 9; i++) await caixas.nth(i).check();
  await shot('07-addon');
  await page.click('[data-m=confirmar]');
  await fecharModais();

  // Depois do break, eliminações até a zona de premiação e o campeão
  await minutos(16); await eliminar('Vanessa', true);
  await fecharModais();
  const vivos = await page.evaluate(() => JSON.parse(localStorage.getItem('fpt:v1')).torneios[0].aoVivo.jogadores.filter(j => !j.eliminado).map(j => j.nome));
  const ordemSaida = vivos.filter(n => !['Ana Souza', 'Helena Martins', 'Rafael Cardoso'].includes(n));
  for (const n of ordemSaida) { await minutos(7); await eliminar(n); await fecharModais(); }
  await minutos(9); await eliminar('Rafael');
  await page.waitForSelector('.toast.grande.itm');
  await shot('09-eliminacao-itm', { toasts: true });
  await minutos(14); await fecharModais(); await eliminar('Helena');
  await page.waitForSelector('.campeao');
  await shot('10-parabens');
  await page.click('.modal [data-m=resumo]');
  await shot('11-resumo-final');

  if (erros.length) { console.error('✗ erros de JS:', erros); process.exit(1); }
  await browser.close();
})().catch(e => { console.error('✗', e.message); process.exit(1); });
