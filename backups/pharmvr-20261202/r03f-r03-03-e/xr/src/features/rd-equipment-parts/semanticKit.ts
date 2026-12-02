// Coordinates are primitive placement points in the local builder, before Kit.add
// applies its matrix or merges materials. A pipe is placed at its midpoint.
const close = (a: number, b: number) => Math.abs(a - b) < 0.0005;
const oneOf = (a: number, ...values: number[]) => values.some(v => close(a, v));

function notebookAt(mat: string, x: number, y: number, z: number, cx: number, cy: number, cz: number) {
  if (close(z, cz)) {
    if (close(x, cx) && ((mat === 'timber' && close(y, cy + .013)) || (mat === 'paper' && close(y, cy + .030)))) return true;
    if (mat === 'trim' && close(x, cx - .10) && close(y, cy + .037)) return true;
  }
  return mat === 'sage' && close(x, cx + .016) && close(y, cy + .037)
    && oneOf(z - cz, -.072, -.048, -.024, 0, .024, .048);
}

function vialAt(mat: string, x: number, y: number, z: number, cx: number, cy: number, cz: number, size = 1) {
  if (!close(x, cx) || !close(z, cz)) return false;
  const height = (y - cy) / size;
  if (mat === 'paper') return close(height, .06);
  if (mat === 'dark') return close(height, .157);
  return (mat === 'amber' || mat === 'shell') && oneOf(height, .063, .135);
}

function archiveScreen(mat: string, x: number, y: number, z: number, context: string, offsetX: number, offsetY: number) {
  // The nested terminal must also pass through classification before its own
  // done(). Its outer add() at desk height contains mixed furniture/electronics.
  if (mat !== 'dark' || !close(z, 0)) return false;
  if (context === 'terminal') return close(x, 0) && close(y, .53);
  return close(x, offsetX) && close(y, offsetY + .53);
}

export function classifyKit(instrument: string, mat: string, x: number, y: number, z: number, context: string): string {
  switch (instrument) {
    case 'dsc':
      if (context === 'lid') return 'lid';
      if (!close(z, .032)) return '';
      if (oneOf(x, .058, .144) && oneOf(y, .360, .370)) return 'pans';
      if (close(x, .10) && oneOf(y, .323, .350, .345)) return 'cell';
      break;
    case 'ftir':
      if (context === 'anvil' || (close(x, .16) && oneOf(y, .432, .569, .543))) return 'arm';
      if (mat === 'glass' && close(x, .174) && close(y, .381) && close(z, .083)) return 'crystal';
      if (close(x, .175) && close(y, .318) && close(z, .054)) return 'plate';
      if (oneOf(x, .046, .305) && oneOf(y, .348, .353) && oneOf(z, -.070, .180)) return 'plate';
      if (close(x, .174) && oneOf(y, .353, .371) && close(z, .083)) return 'plate';
      break;
    case 'balance':
      if (close(x, 0) && close(y, .150) && close(z, -.037)) return 'pan';
      if ((mat === 'steel' || mat === 'glass') && oneOf(y, .279, .280)) return 'shield';
      if ((mat === 'graphite' && close(y, .433)) || (mat === 'dark' && close(x, .11) && close(y, .27))) return 'shield';
      if (close(x, 0) && ((close(y, .116) && close(z, .201)) || (close(y, .132) && close(z, .209)))) return 'display';
      break;
    case 'mixer':
      if (context === 'drum') {
        if (oneOf(y, -.140, -.144)) return 'out';
        if (oneOf(y, .207, .216, .224, .230)) return 'lids';
        if (oneOf(y, -.056, .094)) return 'vessel';
        break;
      }
      if (mat === 'steel' && oneOf(x, .012, .362) && close(y, .316)) return 'drive';
      break;
    case 'bath':
      if (mat === 'steel' && close(x, .263) && close(z, -.085)) return 'transfer';
      if (mat === 'dark' && close(x, 0) && close(y, .178) && close(z, 0)) return 'heater';
      if (mat === 'steel' && oneOf(y, .237, .307, .2505, .252)) return 'vessel';
      if (oneOf(y, .328, .529, .421, .574) && x < 0) return 'stirrer';
      break;
    case 'mould':
    case 'ovula':
      if (close(x, 0) && close(z, .005)) {
        if (mat === 'steel' && close(y, .032)) return 'deck';
        // ShapeGeometry carries the location of each of the ten openings in its vertices.
        if (mat === (instrument === 'ovula' ? 'trim' : 'graphite') && close(y, .034)) return 'cavities';
      }
      if (close(Math.abs(x), .164) && close(y, .043) && oneOf(z, .136, .157)) return 'clamps';
      break;
    case 'chiller':
      if (context === 'fridgeDoor') return 'door';
      if (mat === 'steel' && oneOf(y, .201, .323) && close(z, 0)) return 'shelves';
      if (mat === 'teal' && close(x, -.097) && close(y, .051)) return 'display';
      break;
    case 'chamber':
      if (context === 'chamberDoor') return 'door';
      if (context === 'shelfPayload') break;
      if (mat === 'steel' && oneOf(y, .457, .746, 1.024) && oneOf(z, -.319, 0, .316)) return 'shelves';
      if ((mat === 'glass' && close(z, .343)) || (mat === 'steel' && close(x, .263) && close(z, .365))) return 'inner-door';
      if (close(x, .204) && oneOf(y, 1.338, 1.339) && oneOf(z, .456, .467)) return 'display';
      break;
    case 'monitor':
      if (archiveScreen(mat, x, y, z, context, -.20, .91)) return 'display';
      if (notebookAt(mat, x, y, z, .72, .91, .061)) return 'notebook';
      break;
    case 'retain':
      if (mat === 'paper' && oneOf(x, -.462, .144) && close(z, .367)) return 'labels';
      if (oneOf(x, -.302, .304) && ((mat === 'shell' && close(z, .345)) || (mat === 'dark' && close(z, .367)))) return 'drawers';
      break;
    case 'pull':
      if ([-.730, -.544, -.358, -.172].some(cx => vialAt(mat, x, y, z, cx, .958, -.022, 1.15))) return 'vials';
      if (notebookAt(mat, x, y, z, .79, .91, .110)) return 'record';
      break;
    case 'sender':
      if (archiveScreen(mat, x, y, z, context, 0, .76)) return 'display';
      if ((mat === 'timber' || mat === 'sage') && close(x, .72) && oneOf(y, .784, .822, .860) && oneOf(z, -.160, -.147, -.134)) return 'dossier';
      break;
    case 'receiver':
      if (archiveScreen(mat, x, y, z, context, 0, .76)) return 'display';
      if (mat === 'steel' && close(x, -.67) && close(y, .779) && close(z, 0)) return 'samples';
      if ([-.72, -.589].some(cx => vialAt(mat, x, y, z, cx, .800, 0))) return 'samples';
      break;
    case 'receiving':
      // These two raw JSX groups share local geometry. Bind at the indexed
      // tray group, which contains its own rails, base and status label.
      if (context === 'incoming' || context === 'checked') return context;
      break;
    case 'precision':
      // The raw JSX scale and its sign have distinct placements within the Target.
      if (context === 'pan' || context === 'display') return context;
      if (close(x, -7.13) && close(y, 1.066) && close(z, -20.15)) return 'pan';
      if (close(x, -7.13) && close(y, .992) && close(z, -19.940)) return 'display';
      break;
    case 'identity':
      if ([-.180, -.058, .064, .186].some(cx => vialAt(mat, x, y, z, cx, .043, 0, 1.2))) return 'samples';
      if (notebookAt(mat, x, y, z, .48, 0, .015)) return 'record';
      break;
    case 'compatibility':
      if (oneOf(x, -.251, -.001, .249) && close(y, .022) && close(z, 0) && (mat === 'sage' || mat === 'timber')) return 'sets';
      if ([-.25, 0, .25].some(cx => vialAt(mat, x, y, z, cx, .044, .008))) return 'sets';
      if ([-.30, -.05, .20].some(cx => vialAt(mat, x, y, z, cx, .044, -.063, .69))) return 'sets';
      break;
    case 'dose':
      if (oneOf(x, -.460, -.466, -.435) && oneOf(y, .076, .153, .178, .241)) return 'mortar';
      if (mat !== 'paper') break;
      if (oneOf(x, -.150, -.033, .084) && oneOf(y, .032, .047) && oneOf(z, -.040, .065)) return 'portions';
      if (close(x, .349) && oneOf(y, .010, .024, .038, .052)) return 'portions';
      break;
    case 'brief':
    case 'risk':
    case 'doe':
    case 'review':
      if (mat === 'dark' && close(x, 0) && close(y, .56) && close(z, -.046)) return 'display';
      break;
  }
  return '';
}
