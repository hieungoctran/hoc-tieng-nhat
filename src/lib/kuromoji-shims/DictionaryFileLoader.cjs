// Replaces kuromoji's browser loader. Some servers send the .dat.gz files with
// "Content-Encoding: gzip", so the browser has already unzipped them: only gunzip
// when the bytes still start with the gzip magic number.
var DictionaryLoader = require('kuromoji/src/loader/DictionaryLoader');
var zlib = require('zlibjs/bin/gunzip.min.js');

function DictionaryFileLoader(dicPath) {
  DictionaryLoader.apply(this, [dicPath]);
}
DictionaryFileLoader.prototype = Object.create(DictionaryLoader.prototype);

DictionaryFileLoader.prototype.loadArrayBuffer = function (url, callback) {
  fetch(url)
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status + ' ' + url);
      return res.arrayBuffer();
    })
    .then(function (buf) {
      var bytes = new Uint8Array(buf);
      if (bytes[0] === 0x1f && bytes[1] === 0x8b) bytes = new zlib.Zlib.Gunzip(bytes).decompress();
      callback(null, bytes.buffer.byteLength === bytes.length ? bytes.buffer : bytes.slice().buffer);
    })
    .catch(function (err) { callback(err, null); });
};

module.exports = DictionaryFileLoader;
