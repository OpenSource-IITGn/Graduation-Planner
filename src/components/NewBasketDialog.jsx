import { Modal } from './ui.jsx';

export default function NewBasketDialog({ onClose, onSave }) {
  const submit = e => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    onSave(data.get('name').trim() || 'Basket', +data.get('target') || 0);
  };
  return (
    <Modal label="Add a basket" onClose={onClose}>
      <form id="nb" className="in" onSubmit={submit}>
        <h2>Add a basket</h2>
        <label>Name<input id="nbn" name="name" required maxLength={60} data-autofocus /></label>
        <label>Credits required<input id="nbt" name="target" type="number" min="0" max="200" defaultValue="4" required /></label>
        <div className="row"><button className="go">Add basket</button><button type="button" onClick={onClose}>Cancel</button></div>
      </form>
    </Modal>
  );
}
