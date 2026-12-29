// Preencher somente após aprovar a publicação, o destino e o fluxo em celular.
// Abertura manual do compositor. O visitante ainda precisa confirmar o envio.
const channel = { approved: false, phone: '' };

export function whatsappDraft(summary: string): string | null {
  if (!channel.approved || !/^55[1-9]\d{9,10}$/.test(channel.phone) || !summary.trim()) return null;
  return 'https://wa.me/' + channel.phone + '?text=' + encodeURIComponent(summary);
}
