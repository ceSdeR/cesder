#!/usr/bin/env python3
"""
Script para extrair hash MD5 escondida em imagem usando LSB steganography
Uso: python extract_hash.py <imagem.png>
"""

import sys
from PIL import Image
import argparse

def extract_lsb_data(image_path):
    """
    Extrai dados escondidos nos bits menos significativos (LSB) do canal vermelho
    """
    try:
        # Abrir a imagem
        img = Image.open(image_path)
        img = img.convert('RGB')
        
        # Obter pixels da imagem
        pixels = list(img.getdata())
        
        # Extrair bits LSB do canal vermelho
        binary_data = ""
        for pixel in pixels:
            red_channel = pixel[0]
            # Extrair o bit menos significativo
            lsb = red_channel & 1
            binary_data += str(lsb)
        
        # Converter binário para texto
        extracted_text = ""
        for i in range(0, len(binary_data), 8):
            if i + 8 <= len(binary_data):
                byte = binary_data[i:i+8]
                try:
                    char = chr(int(byte, 2))
                    extracted_text += char
                    
                    # Verificar se chegamos ao delimitador
                    if extracted_text.endswith('###END###'):
                        # Remover o delimitador e retornar
                        return extracted_text[:-9]
                except ValueError:
                    continue
        
        return extracted_text
        
    except Exception as e:
        print(f"Erro ao processar imagem: {e}")
        return None

def main():
    parser = argparse.ArgumentParser(description='Extrai hash MD5 escondida em imagem')
    parser.add_argument('image', help='Caminho para a imagem (PNG/JPG)')

    args = parser.parse_args()

    print("🔍 Analisando imagem para dados escondidos...")
    print(f"📁 Arquivo: {args.image}")
    print("-" * 50)
    
    # Extrair dados
    extracted_data = extract_lsb_data(args.image)
    
    if extracted_data:
        print("✅ Dados encontrados!")
        print(f"📝 Hash extraída: {extracted_data}")
        print(f"📏 Comprimento: {len(extracted_data)} caracteres")
        
        # Verificar se parece com hash MD5
        if len(extracted_data) == 32 and all(c in '0123456789abcdef' for c in extracted_data.lower()):
            print("🎯 Formato: MD5 válido")
            print("\n💡 Dicas para quebrar a hash:")
            print("• Use hashcat: hashcat -m 0 -a 0 hash.txt wordlist.txt")
            print("• Use john: john --format=raw-md5 hash.txt")
            print("• Sites online: crackstation.net, md5decrypt.net")
            print("• A palavra está relacionada à segurança cibernética")
        else:
            print("⚠️  Formato: Não parece ser uma hash MD5")
    else:
        print("❌ Nenhum dado escondido encontrado")

if __name__ == "__main__":
    main()
