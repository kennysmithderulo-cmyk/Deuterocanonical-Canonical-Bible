const https = require('https');

const SUPABASE_URL = 'https://ylspdrjrvhixrregmqtg.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlsc3BkcmpydmhpeHJyZWdtcXRnIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4ODgxNjYxOCwiZXhwIjoyMTA0MzkyNjE4fQ.qU4WsMlN40t57jZ_M3i_7mNDYX4UIz6FIoepenDcBaE';

const BOOKS = [
  { name: 'Genesis', chapters: 50 }, { name: 'Exodus', chapters: 40 },
  { name: 'Leviticus', chapters: 27 }, { name: 'Numbers', chapters: 36 },
  { name: 'Deuteronomy', chapters: 34 }, { name: 'Joshua', chapters: 24 },
  { name: 'Judges', chapters: 21 }, { name: 'Ruth', chapters: 4 },
  { name: '1 Samuel', chapters: 31 }, { name: '2 Samuel', chapters: 24 },
  { name: '1 Kings', chapters: 22 }, { name: '2 Kings', chapters: 25 },
  { name: '1 Chronicles', chapters: 29 }, { name: '2 Chronicles', chapters: 36 },
  { name: 'Ezra', chapters: 10 }, { name: 'Nehemiah', chapters: 13 },
  { name: 'Esther', chapters: 10 }, { name: 'Job', chapters: 42 },
  { name: 'Psalms', chapters: 150 }, { name: 'Proverbs', chapters: 31 },
  { name: 'Ecclesiastes', chapters: 12 }, { name: 'Song of Solomon', chapters: 8 },
  { name: 'Isaiah', chapters: 66 }, { name: 'Jeremiah', chapters: 52 },
  { name: 'Lamentations', chapters: 5 }, { name: 'Ezekiel', chapters: 48 },
  { name: 'Daniel', chapters: 12 }, { name: 'Hosea', chapters: 14 },
  { name: 'Joel', chapters: 3 }, { name: 'Amos', chapters: 9 },
  { name: 'Obadiah', chapters: 1 }, { name: 'Jonah', chapters: 4 },
  { name: 'Micah', chapters: 7 }, { name: 'Nahum', chapters: 3 },
  { name: 'Habakkuk', chapters: 3 }, { name: 'Zephaniah', chapters: 3 },
  { name: 'Haggai', chapters: 2 }, { name: 'Zechariah', chapters: 14 },
  { name: 'Malachi', chapters: 4 }, { name: 'Matthew', chapters: 28 },
  { name: 'Mark', chapters: 16 }, { name: 'Luke', chapters: 24 },
  { name: 'John', chapters: 21 }, { name: 'Acts', chapters: 28 },
  { name: 'Romans', chapters: 16 }, { name: '1 Corinthians', chapters: 16 },
  { name: '2 Corinthians', chapters: 13 }, { name: 'Galatians', chapters: 6 },
  { name: 'Ephesians', chapters: 6 }, { name: 'Philippians', chapters: 4 },
  { name: 'Colossians', chapters: 4 }, { name: '1 Thessalonians', chapters: 5 },
  { name: '2 Thessalonians', chapters: 3 }, { name: '1 Timothy', chapters: 6 },
  { name: '2 Timothy', chapters: 4 }, { name: 'Titus', chapters: 3 },
  { name: 'Philemon', chapters: 1 }, { name: 'Hebrews', chapters: 13 },
  { name: 'James', chapters: 5 }, { name: '1 Peter', chapters: 5 },
  { name: '2 Peter', chapters: 3 }, { name: '1 John', chapters: 5 },
  { name: '2 John', chapters: 1 }, { name: '3 John', chapters: 1 },
  { name: 'Jude', chapters: 1 }, { name: 'Revelation', chapters: 22 }
];

function request(method, path, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, SUPABASE_URL);
    const req = https.request(url, {
      method,
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': 'Bearer ' + SUPABASE_KEY,
        'Content-Type': 'application/json',
        'Prefer': body ? 'return=representation' : 'return=minimal'
      }
    }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(res.statusCode < 400 ? JSON.parse(data || '[]') : { error: data, status: res.statusCode });
        } catch { resolve({ raw: data, status: res.statusCode }); }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function get(url) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch { resolve(data); }
      });
    }).on('error', reject);
  });
}

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function main() {
  console.log('=== Bible Import Script ===');
  console.log();
  
  console.log('1. Creating WEB translation...');
  const transResult = await request('POST', '/rest/v1/translations', {
    name: 'World English Bible',
    abbreviation: 'WEB',
    language: 'en',
    year: 2023,
    notes: 'Public domain modern English translation'
  });
  
  var translationId;
  if (transResult.error) {
    console.log('Translation may already exist, checking...');
    const existing = await request('GET', '/rest/v1/translations?abbreviation=eq.WEB', null);
    if (Array.isArray(existing) && existing.length > 0) {
      console.log('Found existing WEB translation: ID ' + existing[0].id);
      console.log();
      translationId = existing[0].id;
    } else {
      console.error('Failed to create/find translation:', transResult);
      return;
    }
  } else {
    translationId = Array.isArray(transResult) ? transResult[0].id : transResult.id;
    console.log('Created translation ID: ' + translationId);
    console.log();
  }
  
  console.log('2. Inserting books...');
  const bookMap = {};
  var order = 1;
  
  for (const book of BOOKS) {
    const testament = order <= 39 ? 'Old Testament' : 'New Testament';
    const result = await request('POST', '/rest/v1/books', {
      name: book.name,
      testament: testament,
      order: order++
    });
    
    if (result.error && result.status === 409) {
      const existing = await request('GET', '/rest/v1/books?name=eq.' + encodeURIComponent(book.name), null);
      if (Array.isArray(existing) && existing.length > 0) {
        bookMap[book.name] = existing[0].id;
        console.log('  ' + book.name + ': ID ' + existing[0].id + ' (existing)');
        continue;
      }
    }
    
    const bookId = Array.isArray(result) ? result[0].id : result.id;
    bookMap[book.name] = bookId;
    console.log('  ' + book.name + ': ID ' + bookId);
    await sleep(50);
  }
  console.log();
  console.log('Inserted ' + Object.keys(bookMap).length + ' books');
  console.log();
  
  console.log('3. Inserting chapters and verses (this will take a while)...');
  var totalChapters = 0, totalVerses = 0;
  
  for (const book of BOOKS) {
    const bookId = bookMap[book.name];
    console.log();
    console.log(book.name + ' (' + book.chapters + ' chapters):');
    
    for (var ch = 1; ch <= book.chapters; ch++) {
      const chResult = await request('POST', '/rest/v1/chapters', {
        book_id: bookId,
        chapter: ch
      });
      
      var chapterId;
      if (chResult.error && chResult.status === 409) {
        const existing = await request('GET', '/rest/v1/chapters?book_id=eq.' + bookId + '&chapter=eq.' + ch, null);
        if (Array.isArray(existing) && existing.length > 0) {
          chapterId = existing[0].id;
        }
      } else {
        chapterId = Array.isArray(chResult) ? chResult[0].id : chResult.id;
      }
      
      try {
        const apiName = book.name.replace(' ', '+');
        const verseData = await get('https://bible-api.com/' + apiName + '+' + ch + '?translation=web');
        
        if (verseData.verses && verseData.verses.length > 0) {
          const verseInserts = verseData.verses.map((v, i) => ({
            chapter_id: chapterId,
            verse: i + 1
          }));
          
          const versesResult = await request('POST', '/rest/v1/verses', verseInserts);
          const insertedVerses = Array.isArray(versesResult) ? versesResult : (versesResult.data || []);
          
          if (insertedVerses.length > 0) {
            const textInserts = insertedVerses.map((v, i) => ({
              verse_id: v.id,
              translation_id: translationId,
              text_content: verseData.verses[i].text.trim()
            }));
            
            await request('POST', '/rest/v1/translation_verses', textInserts);
            totalVerses += insertedVerses.length;
          }
        }
        
        totalChapters++;
        process.stdout.write('  Ch ' + ch + '/' + book.chapters + ' ');
        if (ch % 5 === 0) console.log();
        await sleep(100);
        
      } catch (err) {
        console.log('  Ch ' + ch + ' ERROR: ' + err.message);
      }
    }
    console.log();
    console.log('  ' + book.name + ' done!');
  }
  
  console.log();
  console.log('=== Import Complete! ===');
  console.log('Total: ' + totalChapters + ' chapters, ~' + totalVerses + ' verses');
}

main().catch(console.error);
