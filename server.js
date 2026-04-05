const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const supabase = createClient(
  process.env.SUPABASE_URL || '',
  process.env.SUPABASE_KEY || ''
);

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

function norm(row) {
  var stats = row.stats || [];
  var images = row.images || [];
  var ct = row.collab_types || [];
  if (typeof stats === 'string')  { try { stats = JSON.parse(stats); }  catch(e){ stats = []; } }
  if (typeof images === 'string') { try { images = JSON.parse(images); } catch(e){ images = []; } }
  if (typeof ct === 'string')     { try { ct = JSON.parse(ct); }         catch(e){ ct = []; } }
  return Object.assign({}, row, { stats: stats, images: images, collab_types: ct });
}

// PAGES
app.get('/', function(req, res){ res.sendFile(path.join(__dirname,'public','index.html')); });
app.get('/apply', function(req, res){ res.sendFile(path.join(__dirname,'public','apply.html')); });
app.get('/admin', function(req, res){ res.sendFile(path.join(__dirname,'public','admin.html')); });
app.get('/creators', function(req, res){ res.sendFile(path.join(__dirname,'public','creators.html')); });

app.get('/creator/:username', async function(req, res) {
  try {
    var result = await supabase.from('creators').select('*').eq('username', req.params.username.toLowerCase()).single();
    if (result.error || !result.data) {
      return res.status(404).send('<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Not Found</title><link rel="stylesheet" href="/style.css"></head><body style="display:flex;align-items:center;justify-content:center;min-height:100vh;text-align:center;padding:2rem"><div><p style="font-size:56px;margin-bottom:1rem">🔍</p><h1 style="font-family:var(--fd);font-size:2rem;color:var(--char);margin-bottom:.75rem">Creator Not Found</h1><p style="color:var(--text-3);margin-bottom:2rem">No creator found with username "@'+req.params.username+'"</p><a href="/" style="display:inline-flex;align-items:center;gap:8px;background:var(--terra);color:#fff;padding:12px 24px;border-radius:12px;text-decoration:none;font-weight:600">← Back to Home</a></div></body></html>');
    }
    res.render('creator', { creator: norm(result.data) });
  } catch(err) {
    res.status(500).send('Server error');
  }
});

// API
app.get('/api/creators', async function(req, res) {
  try {
    var result = await supabase.from('creators').select('*').order('created_at', { ascending: false });
    if (result.error) throw result.error;
    res.json((result.data || []).map(norm));
  } catch(err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/creator/:username', async function(req, res) {
  try {
    var result = await supabase.from('creators').select('*').eq('username', req.params.username.toLowerCase()).single();
    if (result.error || !result.data) return res.status(404).json({ error: 'Not found' });
    res.json(norm(result.data));
  } catch(err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/apply', async function(req, res) {
  var b = req.body;
  if (!b.name || !b.name.trim()) return res.status(400).json({ error: 'Name is required' });
  if (!b.username || !b.username.trim()) return res.status(400).json({ error: 'Username is required' });
  if (!b.email || !b.email.trim()) return res.status(400).json({ error: 'Email is required' });
  if (!/^[a-zA-Z0-9_-]+$/.test(b.username)) return res.status(400).json({ error: 'Username: letters, numbers, _ and - only' });
  var slug = b.username.toLowerCase().trim();
  try {
    var existing = await supabase.from('creators').select('username').eq('username', slug).single();
    if (existing.data) return res.status(409).json({ error: 'Username "' + slug + '" is already taken. Please choose another.' });
    var insert = await supabase.from('creators').insert([{
      name: b.name.trim(), username: slug,
      bio: b.bio || null, email: b.email || null, phone: b.phone || null,
      niche: b.niche || null, location: b.location || null,
      profile_image: b.profile_image || null, cover_image: b.cover_image || null,
      video_url: b.video_url || null,
      instagram: b.instagram ? b.instagram.replace('@','').trim() : null,
      tiktok: b.tiktok ? b.tiktok.replace('@','').trim() : null,
      youtube: b.youtube || null, website: b.website || null,
      stats: JSON.stringify(Array.isArray(b.stats) ? b.stats : []),
      images: JSON.stringify(Array.isArray(b.images) ? b.images : []),
      collab_types: JSON.stringify(Array.isArray(b.collab_types) ? b.collab_types : []),
      verified: true, created_at: new Date().toISOString()
    }]);
    if (insert.error) throw insert.error;
    res.json({ success: true, url: '/creator/' + slug });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/admin/save', async function(req, res) {
  var b = req.body;
  if (!b.name || !b.username) return res.status(400).json({ error: 'Name and username required' });
  var slug = b.username.toLowerCase().trim();
  var payload = {
    name: b.name.trim(), username: slug,
    bio: b.bio || null, email: b.email || null, phone: b.phone || null,
    niche: b.niche || null, location: b.location || null,
    profile_image: b.profile_image || null, cover_image: b.cover_image || null,
    video_url: b.video_url || null,
    instagram: b.instagram ? b.instagram.replace('@','').trim() : null,
    tiktok: b.tiktok ? b.tiktok.replace('@','').trim() : null,
    youtube: b.youtube || null, website: b.website || null,
    stats: JSON.stringify(Array.isArray(b.stats) ? b.stats : []),
    images: JSON.stringify(Array.isArray(b.images) ? b.images : []),
    collab_types: JSON.stringify(Array.isArray(b.collab_types) ? b.collab_types : []),
    verified: true
  };
  try {
    var result;
    if (b.original_username) {
      result = await supabase.from('creators').update(payload).eq('username', b.original_username.toLowerCase());
    } else {
      var ex = await supabase.from('creators').select('username').eq('username', slug).single();
      if (ex.data) return res.status(409).json({ error: 'Username "' + slug + '" already exists' });
      payload.created_at = new Date().toISOString();
      result = await supabase.from('creators').insert([payload]);
    }
    if (result.error) throw result.error;
    res.json({ success: true });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/admin/delete', async function(req, res) {
  if (!req.body.username) return res.status(400).json({ error: 'Username required' });
  try {
    var result = await supabase.from('creators').delete().eq('username', req.body.username.toLowerCase());
    if (result.error) throw result.error;
    res.json({ success: true });
  } catch(err) { res.status(500).json({ error: err.message }); }
});

app.use(function(req, res){ res.status(404).redirect('/'); });

app.listen(PORT, function() {
  console.log('\n✦ Rising Digitally running → http://localhost:' + PORT);
  console.log('  /           Homepage');
  console.log('  /creators   KOL Directory');
  console.log('  /apply      Application Form');
  console.log('  /admin      Admin Dashboard');
  console.log('  /creator/:username → KOL Profile\n');
});
