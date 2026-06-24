import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f6f8fb',
  },
  container: {
    padding: 20,
    gap: 16,
  },
  header: {
    gap: 6,
  },
  title: {
    color: '#162033',
    fontSize: 30,
    fontWeight: '800',
  },
  subtitle: {
    color: '#5c667a',
    fontSize: 15,
    lineHeight: 21,
  },
  alertPanel: {
    borderRadius: 8,
    padding: 18,
    borderWidth: 1,
    gap: 6,
  },
  stablePanel: {
    backgroundColor: '#eaf8f0',
    borderColor: '#9fd7b4',
  },
  attentionPanel: {
    backgroundColor: '#fff4db',
    borderColor: '#e4b95f',
  },
  dangerPanel: {
    backgroundColor: '#ffe8e5',
    borderColor: '#df7b70',
  },
  alertLabel: {
    color: '#303848',
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  alertValue: {
    color: '#111827',
    fontSize: 44,
    fontWeight: '900',
  },
  alertMessage: {
    color: '#3d4658',
    fontSize: 15,
    lineHeight: 21,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  button: {
    minHeight: 46,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  startButton: {
    backgroundColor: '#1f7a4d',
    flexGrow: 1,
  },
  stopButton: {
    backgroundColor: '#b54708',
    flexGrow: 1,
  },
  secondaryButton: {
    backgroundColor: '#ffffff',
    borderColor: '#cbd5e1',
    borderWidth: 1,
    flexGrow: 1,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryButtonText: {
    color: '#243047',
    fontSize: 15,
    fontWeight: '800',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metricCard: {
    backgroundColor: '#ffffff',
    borderColor: '#d8dee9',
    borderRadius: 8,
    borderWidth: 1,
    minHeight: 78,
    padding: 12,
    width: '48%',
  },
  metricLabel: {
    color: '#667085',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  metricValue: {
    color: '#182230',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 8,
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionTitle: {
    color: '#1c2435',
    fontSize: 18,
    fontWeight: '800',
  },
  clearButton: {
    backgroundColor: '#ffffff',
    borderColor: '#cbd5e1',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  clearButtonText: {
    color: '#394154',
    fontWeight: '800',
  },
  emptyText: {
    color: '#667085',
    fontSize: 14,
  },
  eventItem: {
    backgroundColor: '#ffffff',
    borderColor: '#d8dee9',
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  eventTitle: {
    color: '#8a2c23',
    fontSize: 15,
    fontWeight: '800',
  },
  eventText: {
    color: '#485368',
    fontSize: 14,
    lineHeight: 20,
  },
  bodyText: {
    color: '#485368',
    fontSize: 15,
    lineHeight: 22,
  },
});
