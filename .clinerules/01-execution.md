# Regla de Ejecución Atómica
- Jamás uses read_file sobre archivos > 150 líneas.
- Todo cambio se aplica mediante un script temporal en Python estándar (_op.py) que se auto-elimina tras ejecutarse.
- Cero dependencias externas: solo stdlib Python 3.10+, Vanilla JS ES2020 y Git.
