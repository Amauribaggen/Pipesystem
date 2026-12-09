"""Gera o PIX (QR Code e "copia e cola") da página de venda do e-book /ebook.

Uso (no computador, uma vez, ou quando mudar a chave ou o preço):
    pip install qrcode==8.0
    python scripts/ebook-pix.py "<chave PIX>" "<NOME DO RECEBEDOR>" "<CIDADE>"

Grava site/img/ebook/pix.svg e site/img/ebook/pix.json. Sem o pix.json o build não gera a página /ebook.
O código segue o padrão BR Code do Banco Central (EMV, PIX estático com valor fixo).
"""
import json, sys, unicodedata, pathlib

PRECO = '56.25'
TXID = 'EBOOKHIDRAULICA'
DESTINO = pathlib.Path(__file__).resolve().parent.parent / 'site' / 'img' / 'ebook'


def campo(id_, valor):
    return f'{id_}{len(valor):02d}{valor}'


def sem_acento(s, n):
    s = unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode()
    return s.upper().strip()[:n]


def crc16(dados):
    crc = 0xFFFF
    for b in dados.encode():
        crc ^= b << 8
        for _ in range(8):
            crc = ((crc << 1) ^ 0x1021) if crc & 0x8000 else crc << 1
            crc &= 0xFFFF
    return f'{crc:04X}'


def payload(chave, nome, cidade):
    conta = campo('00', 'br.gov.bcb.pix') + campo('01', chave)
    p = (campo('00', '01') + campo('26', conta) + campo('52', '0000') + campo('53', '986') + campo('54', PRECO)
         + campo('58', 'BR') + campo('59', sem_acento(nome, 25)) + campo('60', sem_acento(cidade, 15))
         + campo('62', campo('05', TXID)) + '6304')
    return p + crc16(p)


if __name__ == '__main__':
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    chave, nome, cidade = (a.strip() for a in sys.argv[1:])
    import qrcode, qrcode.image.svg
    codigo = payload(chave, nome, cidade)
    DESTINO.mkdir(parents=True, exist_ok=True)
    img = qrcode.make(codigo, image_factory=qrcode.image.svg.SvgPathImage, box_size=10, border=2,
                      error_correction=qrcode.constants.ERROR_CORRECT_M)
    img.save(str(DESTINO / 'pix.svg'))
    (DESTINO / 'pix.json').write_text(json.dumps({'valor': PRECO, 'recebedor': sem_acento(nome, 25), 'cidade': sem_acento(cidade, 15),
                                                  'copiaecola': codigo}, ensure_ascii=False, indent=1), encoding='utf-8')
    print('PIX gerado:', codigo)
