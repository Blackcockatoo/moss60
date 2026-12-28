import Std.Tactic

namespace Moss60
set_option maxRecDepth 10000
set_option maxHeartbeats 4000000

def intStep (p : Int) (v : Int × Int) : Int × Int :=
  (v.2, v.1 + p*v.2)

def intBack (p : Int) (v : Int × Int) : Int × Int :=
  (v.2 - p*v.1, v.1)

theorem back_step (p : Int) (v : Int × Int) : intBack p (intStep p v) = v := by
  rcases v with ⟨a,b⟩
  apply Prod.ext <;> simp [intStep,intBack]

theorem step_back (p : Int) (v : Int × Int) : intStep p (intBack p v) = v := by
  rcases v with ⟨a,b⟩
  apply Prod.ext <;> simp [intStep,intBack]


def intScale (u : Int) (v : Int × Int) : Int × Int := (u*v.1,u*v.2)

theorem scale_commutes (p u : Int) (v : Int × Int) :
    intStep p (intScale u v) = intScale u (intStep p v) := by
  rcases v with ⟨a,b⟩
  apply Prod.ext
  · rfl
  · simp [intStep,intScale,Int.mul_add,Int.mul_left_comm p u b]

def step (m p : Nat) (v : Nat × Nat) : Nat × Nat :=
  (v.2 % m, (v.1 + p*v.2)%m)

def walk (m : Nat) (ps : List Nat) (v : Nat × Nat) : Nat × Nat :=
  ps.foldl (fun a p => step m p a) v

def run (m : Nat) (ps : List Nat) (v : Nat × Nat) : List Nat :=
  match ps with
  | [] => []
  | p :: tail => v.1 :: run m tail (step m p v)

def schedule : List Nat := [2,3,5,7,1]
def blackBlock : List Nat := List.replicate 5 1
def phases (ps : List Nat) (n : Nat) : List Nat := (List.replicate n ps).flatten
def residues := (List.range 10).flatMap (fun a => (List.range 10).map (fun b => (a,b)))
def neg10 (a : Nat × Nat) : Nat × Nat := ((10-a.1)%10,(10-a.2)%10)

theorem mixed_half_turn :
    residues.all (fun v => walk 10 (phases schedule 6) v == neg10 v) = true := by
  decide

theorem mixed_closure :
    residues.all (fun v => walk 10 (phases schedule 12) v == v) = true := by
  decide

theorem black_half_turn :
    residues.all (fun v => walk 10 (phases blackBlock 6) v == neg10 v) = true := by
  decide

theorem black_closure :
    residues.all (fun v => walk 10 (phases blackBlock 12) v == v) = true := by
  decide

def red : List Nat := run 10 (phases schedule 12) (1,1)
def blue : List Nat := run 10 (phases schedule 12) (0,1)
def black : List Nat := run 10 (phases blackBlock 12) (0,1)
def isMinimal60 (xs : List Nat) : Bool :=
  xs.length == 60 && ((List.range 59).map (· + 1)).all (fun k =>
    (List.range 60).any (fun i => xs[i]! != xs[(i+k)%60]!))

theorem minimal_periods : [red,blue,black].all isMinimal60 = true := by decide

def opposition (xs : List Nat) : Bool :=
  (List.range 30).all (fun i => (xs[i]! + xs[i+30]!)%10 == 0)

theorem digit_opposition : [red,blue,black].all opposition = true := by decide

def reading (xs : List Nat) (start stride : Nat) : Nat :=
  (List.range 60).foldl (fun n i => 10*n + xs[(start+stride*i)%60]!) 0

theorem moss_readings :
    reading red 56 1 = 651011303149149358538954377877459099707961961752572156733233 ∧
    reading red 24 59 = 787734598358539419413031101563323376512752571691697079909547 := by
  decide

#print axioms scale_commutes
#print axioms back_step
#print axioms step_back
#print axioms mixed_half_turn
#print axioms mixed_closure
#print axioms black_closure
#print axioms black_half_turn
#print axioms minimal_periods
#print axioms digit_opposition
#print axioms moss_readings
end Moss60
