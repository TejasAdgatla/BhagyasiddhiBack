const fs = require('fs');
const key = {
  type: "service_account",
  project_id: "bhagyasiddhilms",
  private_key_id: "c129b8f05be5bbbb904cacbdfbc31880800ccf81",
  private_key: "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDFabFoINGKHfFx\n2qRgENy6EXTG3iVwSkyTw1i9uNL279xT08lrirOWOxY0zgkoZPFVa7iGOIeo/01c\n0xJo6bZSUyC12vhYUvhFEbuwF/sX2wC/a5Vz/iu2e9y+UtYsaHsfEEOaBy9oTsjy\nVZ7dY8QxToCfcNMPjPxWBAPdlrXx57C3Ebed6AMcZRDR2qM2MABR7R70CkJgmspQ\nu/dwtj6zMvfsYScnfdXZjX3XVXnQ8X2c5HzhbiQOG/H/bZbqGyBncCaZjmDVnxSR\nYhPEuA538BOUUKdUIfyk/iiTJqnFfD1oDfUDErAkV09aa0VOWD9ERdz9Qy4Gb2CS\nvixPgE7FAgMBAAECggEACV4HSMNb5gOfOBGRoKxUKPEYmzIh0Sb5ZL6NeK0rN4Pw\nrrqbMWLqvBtwJY/MP/IwQGck4ZuPll2M6HVsh3VljRj8MZzjEV/Yf4CEqSmuJLbj\n3XFnrVIXdWiBtDc+ietoQjRVnNqv7XFlmBgnemZYQiWxNT+XiEKem59DprFWz1Rj\nX7rWgw7ewN3KxoeBe68d62KzwBmv5vArcSW1kLS5LcNyQE4N8MB97xgl6yK1hgv5\nxtZFy82+2tUNhg/ij1BDT6o1lsFOywLKwtUzv26+TK6mmn/RSXssnzNpCz+VdGYE\ne4S5N8lm6PUMffmsMLQjmH2p3SYdqoeo/hPVoYjp6QKBgQD+I9wQwl0JLJFocBuA\naq5k0IAyg6lbV6YpyOHiBudWOtaFfJzBDEWyVZ0tl3TLhZuKpkp9zMBqmDYMlfSv\nxGHWSnjCEsE86//S0xa1PKZ93ALzIPZDANm5f8GF8E6U4COgKi32UxC0gzIvAShf\nXmCq5/IjQkdUR/i9VUdtT4SOKQKBgQDG242NLohrVgvKG3Y9Lxt6k6EQLtB9SEvW\nE1Ai1rd5+ZNK7Aw+2tQkyMYFBnfkizerUVDngoiVlRsGrlzM8+R/hnsGWnrF/5hR\nw+UzjGlsmXXxSdlO9XWSaTYcmm/N7546H5WOe295p7FoIZkoYZXMPxTdP0GCjaPu\n75oLghbXPQKBgQCcCQxexdc1gMWuZ9aa2+VDRLjRSwE6cfA1i38UtcRnryxzPPVJ\me1Y9zPQAEPXiarcUAlAf+xMBjR5OcDIAj1HwuWt0rIOY5/oo243zIs0j1bITB6n\nOOh0+jmpsMeupId7GSqrKIkDK+It9foBxAJ6LHsApvsAhkf0h12Zgc8TMQKBgHN0\nUVDg7W90O9AR9ao8SXX3dJHSvFWgvfcCq4ouo8P7tRrQxaNQpc7diqqsQLu+YInk\n4lYnoWlHcrOEVHjiOY4Y5CCiM5n1ddgzJkWxhhv5VVLMD5EaTjK9Rx+AQt2L+4+/\nerOI0wYM6KGOsD+TuMcm8NQrv7suxTkaf5Oi6eP5AoGATOniNheBvWaBib+fiQKW\nj+bwKE9w9uJWTWmFemGgBQz4qEu2szJt23jZxOA+xGRsxGEucIeU1V809lWkfHWs\nrt2EgWc5fukdT6alLmECzN6NICzvPcgwmh45/X4RdROOrrRRKviAB165pwFWNGrd\nPXcxM1q/wQky35KpTTGV5is=\n-----END PRIVATE KEY-----\n",
  "client_email": "drive-manager@bhagyasiddhilms.iam.gserviceaccount.com",
  "client_id": "101517792160192751592",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/drive-manager%40bhagyasiddhilms.iam.gserviceaccount.com",
  "universe_domain": "googleapis.com"
};

fs.writeFileSync('gdrive_key.json', JSON.stringify(key, null, 2));
console.log('Sanctuary Handshake Key Rebuilt Successfully');
