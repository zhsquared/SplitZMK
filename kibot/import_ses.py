#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import sys, getopt
import pcbnew
"""
This program runs pcbnew and imports a Specctra SES file, then saves the result
as a new KiCad PCB. 
"""

def main(argv):
  board_file = ''
  output_file = ''
  session_file = ''
  try:
    opts, args = getopt.getopt(argv, "hb:s:o:",["board=","session=","output="])
  except getopt.GetoptError:
    print ('import_ses.py -b <board_file> -s <session_file> -o <output_file>')
    sys.exit(2)
  for opt, arg in opts:
    if opt == '-h': 
      print ('import_ses.py -b <board_file> -s <session_file> -o <output_file>')
      sys.exit()
    elif opt in ("-b", "--board"):
      board_file = arg
    elif opt in ("-s", "--session"):
      session_file = arg
    elif opt in ("-o", "--output"):
      output_file = arg
  print('Importing Specctra SES ', session_file,' for ', board_file)
  board = pcbnew.LoadBoard(board_file)
  if not pcbnew.ImportSpecctraSES(board, session_file):
    raise RuntimeError('Could not import Specctra SES: ' + session_file)
  # Both inner layers are ground planes; the router may only pass through them.
  inner = [t for t in board.GetTracks()
           if not isinstance(t, pcbnew.PCB_VIA) and t.GetLayer() in (pcbnew.In1_Cu, pcbnew.In2_Cu)]
  if inner:
    raise RuntimeError(f'{len(inner)} tracks on the inner ground planes: ' + session_file)
  # KiCad 9's command-line DRC can't refill zones, so the routed board is saved
  # filled; unfilled ground planes would read as missing GND connections.
  pcbnew.ZONE_FILLER(board).Fill(board.Zones())
  success = pcbnew.SaveBoard(output_file, board, True)
  if success:
    print('Saved output to ', output_file)
  else:
    print('Couldn\'t save output to ', output_file)

if __name__ == "__main__":
   main(sys.argv[1:])
