// Browser stand-in for Node's "path", which kuromoji only uses to join the dictionary folder and file name.
module.exports = {
  join: function () {
    return Array.prototype.slice.call(arguments).join('/').replace(/\/{2,}/g, '/');
  },
};
