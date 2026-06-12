import http from 'http';
import url from 'url';
import data from './pelis.json' with { type: 'json' };
import fs from 'fs';


// Cambiar esta función por la lectura del archivo de pelis con fs
function leerPelis() {
  const contenido = fs.readFileSync('./pelis.json', 'utf-8');
  return JSON.parse(contenido);
}
// Crear servidor HTTP
const server = http.createServer((req, res) => {
  const path = url.parse(req.url).pathname;
  const pelis = leerPelis();

  switch (true) {
    // Bienvenida
    case path === '/':
      res.writeHead(200, {
        'Content-Type': 'text/plain; charset=utf-8'
      });
      res.end('Bienvenido al servidor de pelis.');
      break;

    // Todas las películas
    case path === '/pelis/all':
      res.writeHead(200, {
        'Content-Type': 'application/json'
      });
      res.end(JSON.stringify(pelis));
      break;

    // Buscar película por ID
    case /^\/pelis\/id\/\d+$/.test(path): {
      const id = parseInt(path.split('/')[3]);

      const peli = pelis.find(p => p.id === id);

      if (peli) {
        res.writeHead(200, {
          'Content-Type': 'application/json'
        });
        res.end(JSON.stringify(peli));
      } else {
        res.writeHead(404, {
          'Content-Type': 'application/json'
        });
        res.end(JSON.stringify({
          status: 404,
          message: 'Peli no encontrada'
        }));
      }
      break;
    }

    // Buscar por nombre
    case /^\/pelis\/nombre\/.+$/.test(path): {
      const nombre = decodeURIComponent(path.split('/')[3]).toLowerCase();

      const resultado = pelis.filter(p =>
        p.nombre.toLowerCase().includes(nombre)
      );

      res.writeHead(200, {
        'Content-Type': 'application/json'
      });
      res.end(JSON.stringify(resultado));
      break;
    }

    // Verificar existencia
    case /^\/pelis\/existe\/.+$/.test(path): {
      const nombre = decodeURIComponent(path.split('/')[3]).toLowerCase();

      const existe = pelis.some(
        p => p.nombre.toLowerCase() === nombre
      );

      res.writeHead(200, {
        'Content-Type': 'application/json'
      });
      res.end(JSON.stringify({ existe }));
      break;
    }

    // Ruta inexistente
    default:
      res.writeHead(404, {
        'Content-Type': 'application/json'
      });
      res.end(JSON.stringify({
        status: 404,
        message: 'Ruta inexistente'
      }));
  }
});

// Iniciar servidor
const PUERTO = 3000;

server.listen(PUERTO, () => {
  console.log(`Servidor corriendo en http://localhost:${PUERTO}/`);
  console.log('Rutas disponibles:');
  console.log(`http://localhost:${PUERTO}/`);
  console.log(`http://localhost:${PUERTO}/pelis/all`);
  console.log(`http://localhost:${PUERTO}/pelis/id/1`);
  console.log(`http://localhost:${PUERTO}/pelis/nombre/Titanic`);
  console.log(`http://localhost:${PUERTO}/pelis/existe/El%20Padrino`);
});