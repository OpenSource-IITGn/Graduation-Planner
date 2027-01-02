import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePlan } from './hooks/usePlan.js';
import { createEngine } from './lib/engine.js';
import * as actions from './lib/actions.js';
import { total, real } from './lib/format.js';
import Header from './components/Header.jsx';
import Baskets from './components/Baskets.jsx';
import Board from './components/Board.jsx';
import Goals from './components/Goals.jsx';
import Attention from './components/Attention.jsx';
import CourseDialog from './components/CourseDialog.jsx';
import BasketDialog from './components/BasketDialog.jsx';
import ImportDialog from './components/ImportDialog.jsx';
import NewBasketDialog from './components/NewBasketDialog.jsx';

export default function App() {
  const { plan, saved, canUndo, change, replace, undo } = usePlan();
  const engine = useMemo(() => createEngine(plan), [plan]);
  const checks = useMemo(() => engine.checks(), [engine]);
  const [dialog, setDialog] = useState(null); // {type:'course'|'basket'|'newBasket'|'import', ...}
  const [message, setMessage] = useState('');
  const timer = useRef();

  const toast = useCallback(text => {
    setMessage(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(''), 7000);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const close = () => setDialog(null);
  const openBasket = id => setDialog({ type: 'basket', id });
  const openCourse = id => {
    const course = plan.courses.find(c => c.id === id);
    if (course) setDialog({ type: 'course', course, isNew: false });
  };
  // fixed: keep the basket given instead of suggesting one; pick: start with this catalogue course
  const newCourse = (extra, { fixed = false, pick = '' } = {}) =>
    setDialog({ type: 'course', course: actions.blankCourse(plan, extra), isNew: true, fixed, pick });

  const saveCourse = (id, fields) => {
    close();
    if (change(p => actions.saveCourse(p, id, fields))) toast(`Filled an empty slot in ${engine.basket(fields.b).name}.`);
  };
  const deleteCourse = id => {
    close();
    change(p => actions.deleteCourse(p, id));
    toast('Deleted. Undo brings it back.');
  };
  const importCourses = (rows, year, cur) => {
    close();
    const { added, updated } = change(p => actions.importCourses(p, rows, year, cur));
    toast(`${[added && `Added ${added}`, updated && `updated ${updated}`].filter(Boolean).join(', ').replace(/^u/, 'U')} from the ims. Check the baskets and minors. Undo reverses it.`);
  };
  const addToGoal = goal => {
    const oe = engine.basket('oe');
    const share = engine.sharedOE().size < 2 && total(real(engine.inBasket('oe'))) < oe.target;
    newCourse({ goal, b: share ? 'oe' : 'x' }, { fixed: true });
  };

  return (
    <>
      <Header {...{ plan, engine, checks, saved, canUndo, change, replace, undo, toast, newCourse }} onImport={() => setDialog({ type: 'import' })} />
      <main className="wrap">
        <Baskets engine={engine} onOpen={openBasket} onAdd={() => setDialog({ type: 'newBasket' })} />
        <Board engine={engine} change={change} onOpen={openCourse} onAdd={term => newCourse({ term })} />
      </main>
      <div className="wrap" id="low">
        <Goals engine={engine} change={change} onOpen={openCourse} onAdd={addToGoal} />
        <Attention checks={checks} onCourse={openCourse} onBasket={openBasket} />
      </div>
      <footer>
        <div className="wrap sm">
          <p>Rules come from Academic Affairs Advisory 13 (November 2026) and Advisory 63 on minors (version 1.11, September 2026), for students admitted from AY 2022-23. Where the advisories give no credits for a course, the planner fills in 4, so check these against the course listing. This is an unofficial planning aid, not run by IIT Gandhinagar. Your faculty advisor and the academic office confirm what counts.</p>
        </div>
        <div className="credit">
          Created by <a href="https://www.linkedin.com/in/kalpshah18" target="_blank" rel="noopener noreferrer">Kalp Shah</a>
        </div>
      </footer>

      {dialog?.type === 'course' && (
        <CourseDialog key={dialog.course.id} {...dialog} engine={engine} onClose={close} onSave={saveCourse} onDelete={deleteCourse} />
      )}
      {dialog?.type === 'basket' && engine.basket(dialog.id) && (
        <BasketDialog
          key={dialog.id} id={dialog.id} engine={engine} change={change} onClose={close} onCourse={openCourse}
          onTake={code => newCourse({ b: dialog.id, kind: dialog.id === 'opc' ? 'project' : 'course' }, { fixed: true, pick: code })}
        />
      )}
      {dialog?.type === 'newBasket' && (
        <NewBasketDialog onClose={close} onSave={(name, target) => { close(); change(p => actions.addBasket(p, name, target)); }} />
      )}
      {dialog?.type === 'import' && <ImportDialog plan={plan} onClose={close} onImport={importCourses} />}
      <div id="toast" role="status">{message}</div>
    </>
  );
}
