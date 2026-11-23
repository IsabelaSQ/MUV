{
 const firstNames=['Aline','Felipe','Thiago','Letícia','Eduardo','Natália','Daniel','Priscila','Vinícius','Carolina','Marcelo','Bianca','Leandro','Renata','Arthur','Gabriela','Mateus','Larissa','Fernando','Patrícia','Igor','Vanessa','Murilo','Elisa','Samuel','Mônica','Vitor','Luana','Antônio','Cecília','João','Manuela','Heitor','Bruna'];
 const lastNames=['Almeida','Oliveira','Santos','Costa','Barbosa','Carvalho','Ribeiro','Martins','Lopes','Pereira','Moura','Cardoso','Teixeira','Gomes','Nogueira','Azevedo','Cavalcante','Moreira','Freitas','Vieira','Mendes','Campos','Duarte','Farias','Pinto','Macedo','Rezende','Batista','Machado','Ramos','Tavares','Monteiro','Rocha','Ferreira'];
 const formats=[['Remoto','Presencial'],['Remoto','Híbrido'],['Presencial','Híbrido']];
 const levels=['Iniciante','Intermediário','Avançado'];
 const availability=['Manhã','Tarde','Noite','Fins de semana'];
 const cities=['Joinville','São Paulo','Curitiba','Florianópolis'];
 const prices=[150,165,175,190,205,220,245,310];
 const descriptions=[
  'Acompanhamento individual com metas graduais e ajustes de acordo com a rotina.',
  'Planejamento personalizado, feedback contínuo e evolução no ritmo de cada aluno.',
  'Treinos estruturados para desenvolver técnica, condicionamento e consistência.',
  'Orientação próxima para organizar a semana e avançar com segurança.'
 ];
 const used=new Set(MUV.pool.map(person=>person.name));
 let nameIndex=0,profileIndex=0;
 const makeName=()=>{while(nameIndex<firstNames.length*lastNames.length){const name=`${firstNames[nameIndex%firstNames.length]} ${lastNames[Math.floor(nameIndex/firstNames.length)]}`;nameIndex++;if(!used.has(name)){used.add(name);return name}}return `Profissional MUV ${used.size+1}`};
 const sports=[...new Set(MUV.pool.map(person=>person.sport))];
 for(const sport of sports){
  const existing=MUV.pool.filter(person=>person.sport===sport).length;
  const needed=Math.max(0,7-existing);
  const sample=MUV.pool.find(person=>person.sport===sport);
  for(let i=0;i<needed;i++,profileIndex++){
   const coachName=makeName();
   const photo=muvCoachPortraits[profileIndex%muvCoachPortraits.length];
   const formatSet=formats[profileIndex%formats.length];
   MUV.pool.push({
    name:coachName,emoji:'🏃',sport,desc:sample?.desc||'Treinamento individual',
    tags:[...formatSet,levels[profileIndex%levels.length]],
    rating:['4,7','4,8','4,9','5,0'][profileIndex%4],reviews:12+(profileIndex*7%31),
    price:prices[profileIndex%prices.length],creds:'CREF validado',
    about:descriptions[profileIndex%descriptions.length],photo,
    availability:availability[profileIndex%availability.length],city:cities[profileIndex%cities.length]
   });
  }
 }
}
