#!/bin/sh
# Double-clic : lance le site en local et l'ouvre dans le navigateur (http://localhost:8790).
# Laisser cette fenêtre ouverte tant qu'on regarde le site ; la fermer arrête le site.
cd "$(dirname "$0")"
NODE=$(command -v node || echo /usr/local/bin/node)
if curl -s -o /dev/null http://localhost:8790/; then
  echo "Le site tourne déjà : ouverture du navigateur."
  open http://localhost:8790/
  exit 0
fi
(sleep 1; open http://localhost:8790/) &
echo "Site lancé sur http://localhost:8790 — fermer cette fenêtre pour l'arrêter."
exec "$NODE" outils/apercu.js 8790
