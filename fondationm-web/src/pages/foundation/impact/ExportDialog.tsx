import { useRef } from 'react'
import { Button } from '../../../components/ui/Button'
import { Modal } from '../../../components/ui/Modal'
import { plural } from '../meetings/foundationMeetingState'

export type ExportMode = 'csv' | 'print'

interface ExportDialogProps {
  mode: ExportMode | null
  /** Nombre de rencontres concernées. */
  count: number
  onClose: () => void
  onConfirm: (mode: ExportMode) => void
}

/**
 * Avertissement avant l'export CSV et avant l'impression (décision 162) : données sensibles, réservées à l'équipe ;
 * focus sur « Annuler ». Le texte ne promet aucune traçabilité (aucune n'existe, décision 163).
 */
export function ExportDialog({ mode, count, onClose, onConfirm }: ExportDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null)
  const csv = mode !== 'print'
  return (
    <Modal
      open={mode !== null}
      title={csv ? 'Exporter les données ?' : 'Imprimer les données ?'}
      onClose={onClose}
      initialFocus={cancelRef}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button ref={cancelRef} variant="outlineInk" size="md" onClick={onClose}>
            Annuler
          </Button>
          <Button size="md" onClick={() => mode !== null && onConfirm(mode)}>
            {csv ? 'Télécharger le CSV' : 'Imprimer'}
          </Button>
        </div>
      }
    >
      <p className="text-[15px] font-semibold text-ink">
        {csv ? 'Ce fichier' : 'Ce document'} contient les chiffres des retours de {plural(count, 'rencontre', 'rencontres')}, avec les noms des
        établissements, des classes et des intervenants. Il est réservé à l’équipe de la Fondation M : ne le partagez pas en dehors. Il ne
        contient ni récit ni nom d’élève.
      </p>
    </Modal>
  )
}
