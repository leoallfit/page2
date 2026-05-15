const Config = (() => {
  let _data = null;

  async function load() {
    if (_data) return _data;
    const res = await fetch('/api/config');
    if (!res.ok) throw new Error('No se pudo cargar la configuración');
    _data = await res.json();
    return _data;
  }

  function get() { return _data; }

  return { load, get };
})();
